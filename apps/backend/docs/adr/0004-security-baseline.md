# ADR-0004: Security Baseline

**Status:** Accepted  
**Date:** October 2025  
**Deciders:** Development Team, Technical Lead, Security Reviewer  
**Related ADRs:** [ADR-0002: Tech Stack](./0002-tech-stack-nest-postgres-redis-s3.md)

## Context

The Logistic platform handles sensitive data and critical workflows:
- **Financial Data**: Payment information, bank accounts, transaction history
- **Personal Data**: User profiles, contact information (GDPR compliance)
- **Business Data**: Company information, shipment details, contracts
- **Authentication**: User credentials, JWT tokens, session management

**Security Requirements:**
1. **Confidentiality**: Protect data from unauthorized access
2. **Integrity**: Prevent unauthorized modification
3. **Availability**: Protect against DoS attacks
4. **Auditability**: Track all security-relevant events
5. **Compliance**: GDPR, PCI DSS (future), SOC 2 (future)

**Attack Vectors to Mitigate:**
- Cross-Site Scripting (XSS)
- Cross-Site Request Forgery (CSRF)
- SQL Injection
- NoSQL Injection
- Brute force attacks
- DDoS attacks
- Man-in-the-Middle (MITM)
- Session hijacking
- Information disclosure

## Decisions

We will implement a **defense-in-depth** security strategy with multiple layers:

1. **HTTP Security Headers** (Helmet)
2. **CORS Policy** (Allowlist-based)
3. **Rate Limiting** (Express Rate Limit)
4. **Authentication** (JWT with bcrypt)
5. **Request Tracing** (Request ID middleware)
6. **Structured Logging** (Pino with security events)
7. **Input Validation** (class-validator, DTO validation)
8. **Database Security** (TypeORM parameterized queries)

---

## 1. HTTP Security Headers (Helmet)

**Library:** `helmet` v7+

**Purpose:** Set security-related HTTP headers to protect against common web vulnerabilities.

### Headers Enabled

```typescript
// apps/backend/src/main.ts
app.use(
  helmet({
    hidePoweredBy: true,                    // Remove X-Powered-By header
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],             // Only load resources from same origin
        styleSrc: ["'self'", "'unsafe-inline'"], // Allow inline styles (Swagger)
        scriptSrc: ["'self'"],              // Only scripts from same origin
        imgSrc: ["'self'", 'data:', 'https:'], // Images from same origin + data URIs + HTTPS
      },
    },
    hsts: {
      maxAge: 31536000,                     // 1 year HSTS
      includeSubDomains: true,
      preload: true,
    },
  })
);
```

### Headers Applied

| Header | Value | Protection |
|--------|-------|------------|
| **X-Content-Type-Options** | `nosniff` | Prevents MIME type sniffing |
| **X-Frame-Options** | `DENY` | Prevents clickjacking |
| **X-XSS-Protection** | `1; mode=block` | Enables browser XSS filter |
| **Strict-Transport-Security** | `max-age=31536000; includeSubDomains; preload` | Forces HTTPS |
| **Content-Security-Policy** | `default-src 'self'; ...` | Prevents XSS, injection attacks |
| **Referrer-Policy** | `no-referrer` | Prevents referrer leakage |

**Rationale:**
- ✅ Industry-standard security headers
- ✅ Zero-cost mitigation for common attacks
- ✅ Minimal configuration required
- ✅ Compatible with all modern browsers

**Trade-offs:**
- ⚠️ CSP can break inline scripts (acceptable, use external scripts)
- ⚠️ HSTS requires valid SSL certificate (dev environment uses http, production uses https)

---

## 2. CORS Policy (Allowlist-Based)

**Library:** NestJS built-in CORS support

**Purpose:** Prevent unauthorized cross-origin requests from malicious websites.

### Configuration

```typescript
// apps/backend/src/main.ts
const corsOrigins = configService.corsOrigins; // From CORS_ORIGINS env var

app.enableCors({
  origin: corsOrigins.length === 1 && corsOrigins[0] === '*' 
    ? '*'  // Development: Allow all origins
    : corsOrigins, // Production: Strict allowlist
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
  exposedHeaders: ['x-request-id'],
});
```

### Environment-Specific Configuration

| Environment | CORS_ORIGINS | Rationale |
|-------------|--------------|-----------|
| **Development** | `*` | Allow all origins for local development |
| **Staging** | `https://staging.logistic.com` | Strict allowlist |
| **Production** | `https://logistic.com,https://www.logistic.com` | Strict allowlist |

**Security Benefits:**
- ✅ Prevents malicious websites from making API requests
- ✅ Protects against CSRF attacks (credentials: true requires origin match)
- ✅ Explicit allowlist reduces attack surface

**Best Practices:**
- ❌ Never use `origin: '*'` with `credentials: true` in production
- ✅ Use specific subdomains (e.g., `api.logistic.com`)
- ✅ Validate CORS_ORIGINS at startup (Zod schema)

---

## 3. Rate Limiting

**Library:** `express-rate-limit` v6+

**Purpose:** Protect against brute force attacks, credential stuffing, and DoS.

### Configuration

```typescript
// apps/backend/src/main.ts
app.use(
  rateLimit({
    windowMs: configService.rateLimitTtl,      // Default: 15 minutes
    max: configService.rateLimitMax,           // Default: 100 requests
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,                     // Return rate limit info in headers
    legacyHeaders: false,                      // Disable X-RateLimit-* headers
    skip: (req) => {
      // Skip health check endpoint
      if (configService.rateLimitSkipHealth && req.path === '/health') {
        return true;
      }
      // Skip documentation endpoints
      if (configService.rateLimitSkipDocs && req.path.startsWith('/docs')) {
        return true;
      }
      return false;
    },
  })
);
```

### Environment-Specific Limits

| Environment | Window | Max Requests | Rationale |
|-------------|--------|--------------|-----------|
| **Development** | 15 min | 1000 | Relaxed for testing |
| **Staging** | 15 min | 100 | Production-like limits |
| **Production** | 15 min | 100 | Protect against abuse |

### Response Headers

```
RateLimit-Limit: 100
RateLimit-Remaining: 95
RateLimit-Reset: 1696512000
```

**Rate Limit Response (429 Too Many Requests):**
```json
{
  "statusCode": 429,
  "message": "Too many requests from this IP, please try again later.",
  "error": "Too Many Requests"
}
```

**Security Benefits:**
- ✅ Prevents brute force login attempts
- ✅ Mitigates credential stuffing attacks
- ✅ Protects against DoS (application layer)
- ✅ Per-IP tracking (can be extended to per-user)

**Future Enhancements:**
- Per-endpoint rate limits (stricter for `/auth/login`)
- Per-user rate limits (authenticated users)
- Redis-backed rate limiting (distributed rate limiting across multiple instances)

---

## 4. Authentication (JWT + bcrypt)

**Libraries:** `@nestjs/jwt`, `bcrypt`

**Purpose:** Secure user authentication with industry-standard cryptography.

### Password Hashing (bcrypt)

```typescript
// Password hashing
const hashedPassword = await bcrypt.hash(password, configService.bcryptRounds); // 10 rounds

// Password verification
const isValid = await bcrypt.compare(password, hashedPassword);
```

**Configuration:**
- `BCRYPT_ROUNDS=10` (default, configurable 8-15)
- Higher rounds = slower hashing = more secure (but more CPU cost)

**Security:**
- ✅ Adaptive hashing (cost factor increases over time)
- ✅ Built-in salt generation (unique salt per password)
- ✅ Resistant to rainbow table attacks
- ✅ Industry standard (OWASP recommended)

### JWT Authentication

```typescript
// Token generation
const token = this.jwtService.sign(
  { userId: user.id, role: user.role },
  { expiresIn: configService.jwtExpiresIn } // Default: 15m
);

// Token validation (automatic via JwtAuthGuard)
@UseGuards(JwtAuthGuard)
@Get('profile')
async getProfile(@Request() req: AuthenticatedRequest) {
  return req.user; // { userId: 123, role: 'shipper' }
}
```

**Configuration:**
- `JWT_SECRET`: Min 32 characters (validated at startup)
- `JWT_EXPIRES_IN`: `15m` (short-lived access tokens)
- `REFRESH_TOKEN_EXPIRES_IN`: `7d` (long-lived refresh tokens)

**Security:**
- ✅ Short-lived access tokens (15 minutes) reduce window for stolen token abuse
- ✅ Refresh tokens enable long sessions without sacrificing security
- ✅ Stateless (no server-side session storage)
- ✅ Signature verification prevents token tampering

**Best Practices:**
- ❌ Never store JWT in localStorage (XSS risk)
- ✅ Store JWT in httpOnly cookies (CSRF protection required)
- ✅ Rotate JWT_SECRET periodically (every 6 months)
- ✅ Implement token revocation (blacklist in Redis)

---

## 5. Request Tracing (Request ID Middleware)

**Purpose:** Track requests across the application for debugging and security auditing.

### Implementation

```typescript
// apps/backend/src/common/middleware/request-id.middleware.ts
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const requestId = req.headers['x-request-id'] || uuidv4();
    req['requestId'] = requestId;
    res.setHeader('x-request-id', requestId);
    next();
  }
}
```

**Flow:**
1. Client sends request with `x-request-id` header (optional)
2. Middleware generates UUID if header is missing
3. Request ID is attached to request object
4. Response includes `x-request-id` header
5. All logs include request ID for correlation

**Security Benefits:**
- ✅ Correlate logs across services (audit trail)
- ✅ Track suspicious activity (multiple failed logins with same request ID)
- ✅ Debugging (trace request through entire stack)
- ✅ Compliance (GDPR, SOC 2 require audit logs)

**Example Log:**
```json
{
  "level": 30,
  "time": 1696512000000,
  "msg": "POST /api/v1/auth/login",
  "req": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "method": "POST",
    "url": "/api/v1/auth/login"
  },
  "userId": 123,
  "event": "login.success"
}
```

---

## 6. Structured Logging (Pino)

**Library:** `pino`, `pino-http`

**Purpose:** High-performance JSON logging for security events and audit trails.

### Configuration

```typescript
// apps/backend/src/common/logging/pino-config.ts
export function createPinoHttpConfig(config: AppConfigService) {
  return {
    level: config.logLevel, // debug, info, warn, error
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'req.body.password',
        'req.body.passwordConfirm',
        'req.body.token',
      ],
      censor: '[REDACTED]',
    },
    serializers: {
      req: (req) => ({
        id: req.raw['requestId'],
        method: req.method,
        url: req.url,
        remoteAddress: req.raw.ip,
        userAgent: req.raw.headers['user-agent'],
      }),
      res: (res) => ({
        statusCode: res.statusCode,
      }),
    },
  };
}
```

### Security Event Logging

```typescript
// Login success
logger.info({
  event: 'auth.login.success',
  userId: user.id,
  requestId: req['requestId'],
  ip: req.ip,
  userAgent: req.headers['user-agent'],
}, 'User logged in');

// Login failure
logger.warn({
  event: 'auth.login.failed',
  email: loginDto.email,
  requestId: req['requestId'],
  ip: req.ip,
  reason: 'invalid_credentials',
}, 'Login attempt failed');

// Permission denied
logger.warn({
  event: 'auth.permission_denied',
  userId: user.id,
  resource: 'shipments',
  action: 'delete',
  requestId: req['requestId'],
}, 'User attempted unauthorized action');
```

**Security Benefits:**
- ✅ Audit trail for compliance (GDPR, SOC 2)
- ✅ Detect suspicious activity (multiple failed logins)
- ✅ Incident response (investigate security breaches)
- ✅ Redact sensitive data (passwords, tokens)

**Events to Log:**
- Authentication: login, logout, token refresh, password reset
- Authorization: permission denied, role changes
- Data Access: sensitive data viewed, exported, deleted
- Configuration: settings changed, secrets rotated
- Errors: 5xx errors, exceptions, database errors

---

## 7. Input Validation (class-validator)

**Library:** `class-validator`, `class-transformer`

**Purpose:** Validate and sanitize all user input to prevent injection attacks.

### DTO Validation

```typescript
// apps/backend/src/modules/shipments/dto/create-shipment.dto.ts
import { IsString, IsNotEmpty, IsNumber, Min, IsDateString } from 'class-validator';

export class CreateShipmentDto {
  @IsString()
  @IsNotEmpty()
  origin: string;

  @IsString()
  @IsNotEmpty()
  destination: string;

  @IsNumber()
  @Min(0)
  weight: number;

  @IsDateString()
  pickupDate: string;
}
```

**Global Validation Pipe:**
```typescript
// apps/backend/src/main.ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,              // Strip unknown properties
    forbidNonWhitelisted: true,   // Reject unknown properties
    transform: true,              // Transform input to DTO types
    transformOptions: {
      enableImplicitConversion: true, // Auto-convert types (string → number)
    },
  })
);
```

**Security Benefits:**
- ✅ Prevent injection attacks (SQL, NoSQL, XSS)
- ✅ Type safety (runtime validation matches TypeScript types)
- ✅ Whitelist approach (reject unknown fields)
- ✅ Automatic sanitization (strip HTML, trim strings)

**Validation Error Response:**
```json
{
  "statusCode": 400,
  "message": [
    "weight must be a positive number",
    "pickupDate must be a valid ISO 8601 date string"
  ],
  "error": "Bad Request"
}
```

---

## 8. Database Security (TypeORM)

**Library:** TypeORM (parameterized queries)

**Purpose:** Prevent SQL injection through parameterized queries.

### Automatic Protection

```typescript
// ✅ SAFE: TypeORM parameterizes all queries
const shipment = await this.shipmentRepo.findOne({
  where: { id: shipmentId }, // Parameterized
});

// ✅ SAFE: Query builder with parameters
const results = await this.shipmentRepo
  .createQueryBuilder('shipment')
  .where('shipment.status = :status', { status: 'pending' })
  .getMany();
```

### Raw Queries (Use with Caution)

```typescript
// ❌ DANGEROUS: Raw query with string interpolation
const results = await this.shipmentRepo.query(
  `SELECT * FROM shipments WHERE status = '${status}'` // SQL INJECTION!
);

// ✅ SAFE: Raw query with parameters
const results = await this.shipmentRepo.query(
  `SELECT * FROM shipments WHERE status = $1`,
  [status]
);
```

**Best Practices:**
- ✅ Always use TypeORM methods (find, save, update)
- ✅ Use query builder with parameters
- ❌ Avoid raw queries unless absolutely necessary
- ✅ Review all raw queries in code review

---

## Consequences

### Positive Consequences ✅

1. **Defense in Depth**: Multiple layers of security reduce single point of failure
2. **Industry Standards**: Helmet, bcrypt, JWT are battle-tested
3. **Compliance Ready**: Audit logs, encryption, access control for GDPR, SOC 2
4. **Developer Experience**: NestJS guards/pipes make security transparent
5. **Low Overhead**: Minimal performance impact (<5ms per request)

### Negative Consequences ⚠️

1. **Complexity**: More moving parts (rate limiting, JWT, request ID)
2. **Configuration**: More environment variables to manage
3. **Debugging**: Request tracing adds noise to logs (mitigated by structured logging)

### Security Roadmap

#### Phase 1: MVP (Current) ✅
- Helmet, CORS, rate limiting
- JWT authentication with bcrypt
- Request ID middleware
- Structured logging (Pino)
- Input validation (DTOs)

#### Phase 2: Growth (6-12 months)
- **OAuth2**: Support Google, GitHub login
- **2FA**: SMS, TOTP for high-value accounts
- **API Keys**: Service-to-service authentication
- **Webhook Signatures**: HMAC signatures for webhooks

#### Phase 3: Enterprise (12-24 months)
- **SSO**: SAML, OIDC for enterprise customers
- **WAF**: Web Application Firewall (Cloudflare, AWS WAF)
- **DDoS Protection**: Layer 7 DDoS mitigation
- **Secrets Rotation**: Automatic JWT_SECRET rotation
- **Compliance**: PCI DSS, SOC 2 certification

---

## Monitoring & Alerts

### Security Metrics

| Metric | Threshold | Action |
|--------|-----------|--------|
| **Failed Login Rate** | >10 per minute per IP | Block IP, alert admin |
| **429 Rate Limit Hits** | >100 per hour | Investigate traffic pattern |
| **5xx Error Rate** | >1% of requests | Investigate bug or attack |
| **JWT Validation Failures** | >10 per minute | Alert admin (stolen token?) |
| **Permission Denied Rate** | >5% of requests | Investigate authorization bugs |

### Security Alerts

1. **Multiple Failed Logins**: Same IP, different emails (credential stuffing)
2. **High 429 Rate**: Possible DoS attack
3. **JWT Signature Invalid**: Token tampering attempt
4. **SQL Error in Logs**: Possible SQL injection attempt
5. **Unusual Data Access**: User accessing 100+ records in short time

---

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Helmet Documentation](https://helmetjs.github.io/)
- [NestJS Security Best Practices](https://docs.nestjs.com/security/authentication)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [Pino Logging](https://getpino.io/)
- [GDPR Compliance Guide](https://gdpr.eu/)

---

**Review Schedule:** Quarterly  
**Next Review:** January 2026  
**Supersedes:** None  
**Superseded By:** None
