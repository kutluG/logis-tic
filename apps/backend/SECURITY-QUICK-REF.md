# 🔒 Security & Observability Quick Reference

## Quick Test Commands

### Test Security Headers
```bash
curl -I http://localhost:3000/health | grep -E "X-Content-Type-Options|X-Frame-Options"
```

### Test Request ID
```bash
# With custom ID
curl -H "x-request-id: test-123" http://localhost:3000/health -v

# Auto-generated UUID
curl http://localhost:3000/health -v | grep x-request-id
```

### Test Rate Limiting
```powershell
# PowerShell - Make 105 requests
1..105 | ForEach-Object {
    $r = Invoke-WebRequest -Uri http://localhost:3000/api/v1/users/ping -UseBasicParsing
    Write-Host "Request $_: $($r.StatusCode)"
}
```

### View Structured Logs
```bash
# Docker
docker compose logs backend | grep "^{" | jq .

# Filter by request ID
docker compose logs backend | grep "request-id-here"

# Filter errors only
docker compose logs backend | grep '"level":"error"'
```

### Run Test Suite
```bash
node apps/backend/scripts/test-middleware.js
```

## Environment Variables

```bash
# CORS - Comma-separated origins
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_TTL=900000        # 15 minutes
RATE_LIMIT_MAX=100           # 100 requests per window
RATE_LIMIT_SKIP_HEALTH=true  # Skip /health
RATE_LIMIT_SKIP_DOCS=true    # Skip /docs/*
```

## Security Features

| Feature | Status | Config |
|---------|--------|--------|
| **Helmet** | ✅ Enabled | Default + HSTS |
| **X-Powered-By** | ✅ Hidden | hidePoweredBy: true |
| **CORS Allowlist** | ✅ Enabled | CORS_ORIGINS env |
| **Rate Limiting** | ✅ Enabled | 100 req/15min |
| **Skip /health** | ✅ Enabled | RATE_LIMIT_SKIP_HEALTH |
| **Skip /docs** | ✅ Enabled | RATE_LIMIT_SKIP_DOCS |

## Observability Features

| Feature | Status | Output |
|---------|--------|--------|
| **Request ID** | ✅ Enabled | UUID v4 or propagated |
| **Structured Logs** | ✅ Enabled | JSON format |
| **Latency Tracking** | ✅ Enabled | In milliseconds |
| **Log Levels** | ✅ Auto | info/warn/error |
| **Request Tracing** | ✅ Enabled | Via x-request-id |

## Log Format

```json
{
  "level": "info",
  "timestamp": "2025-01-10T12:34:56.789Z",
  "requestId": "uuid-here",
  "method": "GET",
  "path": "/api/v1/endpoint",
  "statusCode": 200,
  "latency": 45
}
```

## Expected Test Results

### Security Headers ✅
```
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Powered-By: [not present]
```

### Request ID ✅
```
# Custom: x-request-id: test-123
# Generated: x-request-id: a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

### Rate Limiting ✅
```
Requests 1-100: 200 OK
Requests 101+: 429 Too Many Requests
Headers: RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset
```

### Structured Logs ✅
```
All HTTP requests logged with:
- requestId
- latency (ms)
- statusCode
- method & path
```

## Documentation

- **Full Guide:** `apps/backend/SECURITY-OBSERVABILITY.md`
- **Summary:** `apps/backend/SECURITY-OBSERVABILITY-SUMMARY.md`
- **README:** `apps/backend/README.md` (updated)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Rate limit too strict | Increase `RATE_LIMIT_MAX` or `RATE_LIMIT_TTL` |
| CORS errors | Add origin to `CORS_ORIGINS` |
| Missing headers | Check Helmet is applied before routes |
| No request ID | Ensure middleware is registered globally |
| Logs not structured | Check LoggerInterceptor is applied |

---
**Quick Start:** `node apps/backend/scripts/test-middleware.js`
