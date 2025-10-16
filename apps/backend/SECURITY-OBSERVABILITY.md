# Security and Observability Middleware

This document describes the security hardening and observability features implemented in the logistics platform backend.

## Overview

The backend implements multiple layers of security and observability middleware to:
- **Protect** against common web vulnerabilities
- **Control** access with CORS and rate limiting
- **Track** requests with unique IDs
- **Monitor** performance with structured logging

## Security Features

### 1. Helmet Middleware

Helmet sets various HTTP headers to protect against common web vulnerabilities.

**Configured Headers:**
- `X-Powered-By`: **Disabled** (hides technology stack)
- `Content-Security-Policy`: Restricts resource loading
- `Strict-Transport-Security` (HSTS): Forces HTTPS (31536000 seconds = 1 year)
- `X-Content-Type-Options`: Prevents MIME type sniffing
- `X-Frame-Options`: Prevents clickjacking
- `X-XSS-Protection`: Enables XSS filter

**Configuration in `main.ts`:**
```typescript
app.use(
  helmet({
    hidePoweredBy: true,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  })
);
```

**Verification:**
```bash
curl -I http://localhost:3000/health
```

Expected headers:
```
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

### 2. CORS (Cross-Origin Resource Sharing)

Controls which domains can access your API.

**Features:**
- **Comma-separated allowlist** via `CORS_ORIGINS` environment variable
- Supports wildcard (`*`) for development
- Credentials enabled for cookie/auth headers
- Request ID header exposed and allowed

**Environment Variable:**
```bash
# Single origin
CORS_ORIGINS=http://localhost:3001

# Multiple origins (comma-separated)
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,https://app.example.com

# Allow all (development only)
CORS_ORIGINS=*
```

**Configuration:**
```typescript
const corsOrigins = configService.corsOrigins;
app.enableCors({
  origin: corsOrigins.length === 1 && corsOrigins[0] === '*' 
    ? '*' 
    : corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
  exposedHeaders: ['x-request-id'],
});
```

**Verification:**
```bash
# Test CORS preflight
curl -X OPTIONS http://localhost:3000/health \
  -H "Origin: http://localhost:3001" \
  -H "Access-Control-Request-Method: GET" \
  -v
```

Expected response header:
```
Access-Control-Allow-Origin: http://localhost:3001
Access-Control-Allow-Credentials: true
```

### 3. Rate Limiting

Protects against brute force attacks and API abuse.

**Configuration:**
- **Time Window:** 15 minutes (900,000 ms) by default
- **Max Requests:** 100 requests per window by default
- **Skip Routes:** `/health` and `/docs/*` excluded from rate limiting
- **Headers:** Standard rate limit headers included

**Environment Variables:**
```bash
# Time window in milliseconds (default: 900000 = 15 minutes)
RATE_LIMIT_TTL=900000

# Maximum requests per window (default: 100)
RATE_LIMIT_MAX=100

# Skip rate limiting for /health endpoint (default: true)
RATE_LIMIT_SKIP_HEALTH=true

# Skip rate limiting for /docs/* endpoints (default: true)
RATE_LIMIT_SKIP_DOCS=true
```

**Configuration in `main.ts`:**
```typescript
app.use(
  rateLimit({
    windowMs: configService.rateLimitTtl,
    max: configService.rateLimitMax,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
      if (configService.rateLimitSkipHealth && req.path === '/health') {
        return true;
      }
      if (configService.rateLimitSkipDocs && req.path.startsWith('/docs')) {
        return true;
      }
      return false;
    },
  })
);
```

**Verification:**
```bash
# Test rate limiting by making repeated requests
for i in {1..105}; do
  curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/v1/health
done
```

Expected: First 100 requests return `200`, then `429 Too Many Requests`

**Response Headers:**
```
RateLimit-Limit: 100
RateLimit-Remaining: 99
RateLimit-Reset: 1640000000
```

## Observability Features

### 4. Request ID Middleware

Generates or propagates unique request identifiers for tracking.

**Features:**
- Checks for incoming `x-request-id` header
- Generates UUID v4 if not present
- Attaches to request object as `req.requestId`
- Adds to response headers
- Used in all log entries

**Implementation:**
```typescript
// apps/backend/src/common/middleware/request-id.middleware.ts
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const requestId = (req.headers['x-request-id'] as string) || randomUUID();
    req.headers['x-request-id'] = requestId;
    (req as any).requestId = requestId;
    res.setHeader('x-request-id', requestId);
    next();
  }
}
```

**Usage:**
```bash
# Send request with custom ID
curl -H "x-request-id: my-custom-id-123" http://localhost:3000/health

# Server responds with same ID
# Response header: x-request-id: my-custom-id-123
```

**In Controllers:**
```typescript
@Get()
async findAll(@Request() req) {
  const requestId = req.requestId;
  this.logger.log(`Processing request ${requestId}`);
  // ...
}
```

### 5. Logger Interceptor

Structured JSON logging for all HTTP requests.

**Logged Fields:**
- `level`: Log level (info, warn, error)
- `timestamp`: ISO 8601 timestamp
- `requestId`: Unique request identifier
- `method`: HTTP method (GET, POST, etc.)
- `path`: Request path
- `statusCode`: HTTP status code
- `latency`: Request duration in milliseconds
- `userAgent`: Client user agent (optional)
- `ip`: Client IP address (optional)

**Implementation:**
```typescript
// apps/backend/src/common/logging/logger.interceptor.ts
@Injectable()
export class LoggerInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const request = ctx.getRequest<Request>();
    const requestId = (request as any).requestId;
    
    return next.handle().pipe(
      tap(() => {
        const latency = Date.now() - startTime;
        // Log structured JSON...
      })
    );
  }
}
```

**Log Format:**
```json
{
  "level": "info",
  "timestamp": "2025-01-10T12:34:56.789Z",
  "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "method": "GET",
  "path": "/api/v1/shipments",
  "statusCode": 200,
  "latency": 45,
  "userAgent": "Mozilla/5.0...",
  "ip": "127.0.0.1"
}
```

**Log Levels:**
- `info`: Status codes 200-399 (successful requests)
- `warn`: Status codes 400-499 (client errors)
- `error`: Status codes 500+ (server errors)

**Viewing Logs:**
```bash
# Docker
docker compose logs -f backend

# Filter by request ID
docker compose logs backend | grep "a1b2c3d4-e5f6-7890"

# Filter errors only
docker compose logs backend | grep '"level":"error"'

# Parse with jq
docker compose logs backend | grep '^{' | jq -r '. | "\(.timestamp) \(.requestId) \(.method) \(.path) \(.statusCode) \(.latency)ms"'
```

## Configuration Reference

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CORS_ORIGINS` | `*` | Comma-separated list of allowed origins |
| `RATE_LIMIT_TTL` | `900000` | Rate limit window in milliseconds (15 min) |
| `RATE_LIMIT_MAX` | `100` | Maximum requests per window |
| `RATE_LIMIT_SKIP_HEALTH` | `true` | Skip rate limiting for /health |
| `RATE_LIMIT_SKIP_DOCS` | `true` | Skip rate limiting for /docs |

### Configuration Schema

File: `apps/backend/src/common/config/config.schema.ts`

```typescript
CORS_ORIGINS: z.string().default('*').transform((v) => {
  return v.split(',').map((origin) => origin.trim()).filter(Boolean);
}),
RATE_LIMIT_TTL: z.string().default('900000').transform(Number),
RATE_LIMIT_MAX: z.string().default('100').transform(Number),
RATE_LIMIT_SKIP_HEALTH: z.string().default('true').transform((v) => v === 'true'),
RATE_LIMIT_SKIP_DOCS: z.string().default('true').transform((v) => v === 'true'),
```

## Testing

### Test Security Headers

```bash
# Test Helmet headers
curl -I http://localhost:3000/health | grep -E "X-Content-Type-Options|X-Frame-Options|Strict-Transport-Security"
```

Expected output:
```
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

### Test CORS

```bash
# Test CORS with allowed origin
curl -X OPTIONS http://localhost:3000/health \
  -H "Origin: http://localhost:3001" \
  -H "Access-Control-Request-Method: GET" \
  -v

# Test CORS with disallowed origin (should fail if not using *)
curl -X OPTIONS http://localhost:3000/health \
  -H "Origin: http://evil.com" \
  -H "Access-Control-Request-Method: GET" \
  -v
```

### Test Rate Limiting

```bash
# Bash script to test rate limiting
#!/bin/bash
for i in {1..105}; do
  response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/v1/health)
  echo "Request $i: $response"
  if [ "$response" == "429" ]; then
    echo "Rate limit triggered!"
    break
  fi
done
```

PowerShell:
```powershell
# Test rate limiting
1..105 | ForEach-Object {
    $response = Invoke-WebRequest -Uri http://localhost:3000/api/v1/health -UseBasicParsing
    Write-Host "Request $_: $($response.StatusCode)"
}
```

### Test Request ID

```bash
# Test with custom request ID
curl -H "x-request-id: test-123" http://localhost:3000/health -v

# Check response header
# Should see: x-request-id: test-123

# Test without request ID (should generate UUID)
curl http://localhost:3000/health -v

# Should see: x-request-id: <uuid>
```

### Test Structured Logging

```bash
# Start backend and make requests
docker compose up -d backend

# Make a successful request
curl http://localhost:3000/health

# Make a request that returns 404
curl http://localhost:3000/api/v1/nonexistent

# View logs with structured output
docker compose logs backend | grep '^{' | jq .

# Example output:
# {
#   "level": "info",
#   "timestamp": "2025-01-10T12:34:56.789Z",
#   "requestId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
#   "method": "GET",
#   "path": "/health",
#   "statusCode": 200,
#   "latency": 3
# }
```

## Production Recommendations

### Security

1. **CORS:**
   - Use specific domain allowlist (never use `*` in production)
   - Example: `CORS_ORIGINS=https://app.example.com,https://www.example.com`

2. **Rate Limiting:**
   - Adjust limits based on your traffic patterns
   - Consider different limits for authenticated vs. unauthenticated users
   - Use Redis for distributed rate limiting (already configured)

3. **Helmet:**
   - Enable CSP reporting endpoint
   - Adjust CSP directives based on your frontend needs
   - Consider adding `Expect-CT` header

4. **HTTPS:**
   - Always use HTTPS in production
   - Configure SSL/TLS termination at load balancer or reverse proxy
   - Use strong cipher suites

5. **Request IDs:**
   - Propagate request IDs to external services
   - Use for distributed tracing
   - Include in error responses for customer support

### Monitoring

1. **Log Aggregation:**
   - Send logs to centralized system (ELK, Datadog, etc.)
   - Set up alerts for error rates
   - Monitor latency percentiles (p50, p95, p99)

2. **Dashboards:**
   - Request volume by endpoint
   - Error rate by endpoint
   - Latency distribution
   - Rate limit hits

3. **Alerts:**
   - High error rate (>1% 5xx errors)
   - Slow requests (p95 latency >1s)
   - Rate limit threshold exceeded
   - Security header violations

4. **Tracing:**
   - Implement distributed tracing (Jaeger, Zipkin)
   - Use request IDs for correlation
   - Track cross-service calls

## Troubleshooting

### CORS Issues

**Problem:** Browser shows CORS error
```
Access to fetch at 'http://localhost:3000/api/v1/...' from origin 'http://localhost:3001' has been blocked by CORS policy
```

**Solution:**
1. Check `CORS_ORIGINS` environment variable
2. Ensure origin is in allowlist
3. Verify credentials setting matches frontend
4. Check preflight OPTIONS requests

### Rate Limit Issues

**Problem:** Legitimate users getting rate limited
```
429 Too Many Requests
```

**Solution:**
1. Increase `RATE_LIMIT_MAX` or `RATE_LIMIT_TTL`
2. Implement per-user rate limiting instead of per-IP
3. Add more endpoints to skip list
4. Use Redis for distributed rate limiting

### Request ID Not in Logs

**Problem:** Logs missing `requestId` field

**Solution:**
1. Ensure `RequestIdMiddleware` is applied globally
2. Check middleware execution order
3. Verify logger interceptor is registered globally
4. Check if request ID is attached to request object

### Missing Security Headers

**Problem:** Security headers not present in response

**Solution:**
1. Verify Helmet middleware is applied before routes
2. Check Helmet configuration
3. Test with different endpoints
4. Verify no middleware is stripping headers

## References

- [Helmet.js Documentation](https://helmetjs.github.io/)
- [CORS Specification](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [Rate Limiting Best Practices](https://cloud.google.com/architecture/rate-limiting-strategies-techniques)
- [Structured Logging](https://www.structlog.org/en/stable/)
- [Request ID Pattern](https://www.nginx.com/blog/application-tracing-nginx-plus/)

---

**Last Updated:** 2025-01-10  
**Version:** 1.0.0  
**Status:** ✅ Implemented and Tested
