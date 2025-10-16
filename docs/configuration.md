# Configuration Quick Reference

Quick reference guide for all environment variables and configuration options in the Logistic platform.

## 📋 Quick Links

- **Full Documentation:** [.env.example](../.env.example)
- **Secrets Strategy:** [secrets.md](./secrets.md)
- **Type Definitions:** `apps/backend/src/common/config/config.schema.ts`

---

## 🚀 Quick Start

```bash
# 1. Copy environment template
cp .env.example .env

# 2. Generate JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 3. Update .env with generated secret

# 4. Start services
docker compose up -d

# 5. Run migrations
pnpm --filter @logistic/backend db:migrate

# 6. Start application
pnpm --filter @logistic/backend dev
```

---

## 📦 Configuration Groups

### Application (`app`)

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `NODE_ENV` | `development` \| `production` \| `test` | `development` | Application environment |
| `PORT` | number | `3000` | HTTP server port (1-65535) |
| `API_PREFIX` | string | `api/v1` | API route prefix |
| `LOG_LEVEL` | `fatal` \| `error` \| `warn` \| `info` \| `debug` \| `trace` | `info` | Logging verbosity |
| `SWAGGER_ENABLED` | boolean | `true` | Enable Swagger documentation |

**Access in code:**
```typescript
const appConfig = this.configService.app;
// or
const port = this.configService.port;
```

---

### Database (`database`)

| Variable | Type | Default | Required | Description |
|----------|------|---------|----------|-------------|
| `DATABASE_URL` | string (URL) | - | Optional | Full PostgreSQL connection URL |
| `DATABASE_HOST` | string | `localhost` | Yes | Database host |
| `DATABASE_PORT` | number | `5432` | Yes | Database port (1-65535) |
| `DATABASE_USER` | string | `postgres` | Yes | Database username |
| `DATABASE_PASSWORD` | string | `postgres` | Yes | Database password |
| `DATABASE_NAME` | string | `logistic_db` | Yes | Database name |
| `DATABASE_SSL` | boolean | `false` | No | Enable SSL/TLS |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | boolean | `true` | No | Reject unauthorized SSL certs |
| `DATABASE_POOL_SIZE` | number | `10` | No | Connection pool size (1-100) |

**Connection Priority:**
1. If `DATABASE_URL` is set → use it (overrides all other DB_* variables)
2. Otherwise → construct from individual `DATABASE_*` variables

**Access in code:**
```typescript
const dbConfig = this.configService.database;
console.log(dbConfig.DATABASE_HOST, dbConfig.DATABASE_PORT);
```

---

### Redis (`redis`)

| Variable | Type | Default | Required | Description |
|----------|------|---------|----------|-------------|
| `REDIS_URL` | string (URL) | `redis://localhost:6379` | Yes | Redis connection URL |
| `REDIS_PASSWORD` | string | - | Optional | Redis password (if not in URL) |
| `REDIS_TLS` | boolean | `false` | No | Enable TLS |

**URL Format:**
```
redis://[:password@]host:port[/db-number]
rediss://[:password@]host:port[/db-number]  # TLS
```

**Access in code:**
```typescript
const redisConfig = this.configService.redis;
console.log(redisConfig.REDIS_URL);
```

---

### S3/Object Storage (`s3`)

| Variable | Type | Default | Required | Description |
|----------|------|---------|----------|-------------|
| `S3_ENDPOINT` | string (URL) | - | Optional | Custom endpoint (MinIO, DigitalOcean) |
| `S3_REGION` | string | `us-east-1` | Yes | AWS region or MinIO region |
| `S3_ACCESS_KEY` | string | - | Required* | Access key ID |
| `S3_SECRET_KEY` | string | - | Required* | Secret access key |
| `S3_BUCKET` | string | `logistic-storage` | Yes | Bucket name |
| `S3_FORCE_PATH_STYLE` | boolean | `false` | No | Use path-style URLs (true for MinIO) |

**Required*:** `S3_ACCESS_KEY` and `S3_SECRET_KEY` are required when `S3_ENDPOINT` is set

**Provider Examples:**

```bash
# MinIO (local/self-hosted)
S3_ENDPOINT=http://minio:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_FORCE_PATH_STYLE=true

# AWS S3
S3_ENDPOINT=  # omit for AWS
S3_REGION=us-east-1
S3_ACCESS_KEY=AKIAIOSFODNN7EXAMPLE
S3_SECRET_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
S3_FORCE_PATH_STYLE=false

# DigitalOcean Spaces
S3_ENDPOINT=https://nyc3.digitaloceanspaces.com
S3_REGION=nyc3
S3_ACCESS_KEY=your-access-key
S3_SECRET_KEY=your-secret-key
S3_FORCE_PATH_STYLE=false
```

**Access in code:**
```typescript
const s3Config = this.configService.s3;
console.log(s3Config.S3_BUCKET, s3Config.S3_REGION);
```

---

### Security (`security`)

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `CORS_ORIGIN` | string | `*` | Single origin (deprecated) |
| `CORS_ORIGINS` | string (CSV) | `*` | Comma-separated list of origins |
| `RATE_LIMIT_TTL` | number (ms) | `900000` | Rate limit time window (15 min) |
| `RATE_LIMIT_MAX` | number | `100` | Max requests per window |
| `RATE_LIMIT_SKIP_HEALTH` | boolean | `true` | Skip rate limit for /health |
| `RATE_LIMIT_SKIP_DOCS` | boolean | `true` | Skip rate limit for /docs/* |

**CORS Examples:**
```bash
# Development
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:4200

# Production
CORS_ORIGINS=https://app.example.com,https://admin.example.com

# Single origin (legacy)
CORS_ORIGIN=https://app.example.com
```

**Rate Limiting:**
- Window: `RATE_LIMIT_TTL` milliseconds
- Max requests: `RATE_LIMIT_MAX` per window
- Exceeding limit → HTTP 429 (Too Many Requests)

**Access in code:**
```typescript
const securityConfig = this.configService.security;
console.log(securityConfig.CORS_ORIGINS, securityConfig.RATE_LIMIT_MAX);
```

---

### Authentication (`auth`)

| Variable | Type | Default | Required | Description |
|----------|------|---------|----------|-------------|
| `JWT_SECRET` | string | - | **Yes** | JWT signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | string | `7d` | No | Access token expiration |
| `REFRESH_TOKEN_EXPIRES_IN` | string | `30d` | No | Refresh token expiration |
| `BCRYPT_ROUNDS` | number | `10` | No | Bcrypt hash rounds (8-15) |

**Token Expiration Format:**
- `s` = seconds (e.g., `60s`)
- `m` = minutes (e.g., `30m`)
- `h` = hours (e.g., `24h`)
- `d` = days (e.g., `7d`)

**Examples:**
```bash
JWT_EXPIRES_IN=7d        # 7 days
JWT_EXPIRES_IN=24h       # 24 hours
JWT_EXPIRES_IN=1800s     # 30 minutes
```

**Generate Strong Secret:**
```bash
# Hexadecimal (64 chars)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Base64 (44 chars)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Access in code:**
```typescript
const authConfig = this.configService.auth;
console.log(authConfig.JWT_SECRET, authConfig.JWT_EXPIRES_IN);
```

---

## 🔍 Validation Rules

### Application Startup

The application validates configuration **on startup** and **fails fast** if:

1. ✅ **Required variables are missing**
   ```
   ❌ Configuration validation failed!
   
   The following environment variables have issues:
     - JWT_SECRET: Required
     - DATABASE_PASSWORD: Required
   ```

2. ✅ **Variables have invalid formats**
   ```
   ❌ Configuration validation failed!
   
   The following environment variables have issues:
     - PORT: Must be >= 1
     - REDIS_URL: Redis URL must start with redis:// or rediss://
   ```

3. ✅ **Production secrets use defaults**
   ```
   ❌ Production environment requires secure values for: JWT_SECRET, DATABASE_PASSWORD
      These values must be set via environment variables or secrets management.
   ```

### Validation Schema

All validation is done using **Zod** schemas in `apps/backend/src/common/config/config.schema.ts`.

**Example schema:**
```typescript
const AppConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: numberString(1, 65535).default('3000'),
  JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters'),
});
```

---

## 🛠️ Usage Examples

### TypeScript (NestJS)

```typescript
import { Injectable } from '@nestjs/common';
import { AppConfigService } from './common/config/app-config.service';

@Injectable()
export class MyService {
  constructor(private configService: AppConfigService) {}

  // Method 1: Use grouped configs (recommended)
  async connectToDatabase() {
    const dbConfig = this.configService.database;
    
    const connection = await createConnection({
      host: dbConfig.DATABASE_HOST,
      port: dbConfig.DATABASE_PORT,
      username: dbConfig.DATABASE_USER,
      password: dbConfig.DATABASE_PASSWORD,
      database: dbConfig.DATABASE_NAME,
      ssl: dbConfig.DATABASE_SSL,
    });
  }

  // Method 2: Use individual getters
  async checkEnvironment() {
    if (this.configService.isProduction) {
      console.log(`Running on port ${this.configService.port}`);
    }
  }

  // Method 3: Access via ConfigService
  getCustomValue() {
    return this.configService.get<string>('CUSTOM_VAR', 'default');
  }
}
```

### Environment Checks

```typescript
// Check environment
if (this.configService.isDevelopment) {
  // Development-specific code
}

if (this.configService.isProduction) {
  // Production-specific code
}

if (this.configService.isTest) {
  // Test-specific code
}
```

---

## 🔐 Production Checklist

Before deploying to production:

- [ ] **JWT_SECRET** - Generated using `crypto.randomBytes(32)`, min 32 chars
- [ ] **DATABASE_PASSWORD** - Strong password (min 16 chars, mixed case, numbers, symbols)
- [ ] **S3_ACCESS_KEY** and **S3_SECRET_KEY** - Not default values (e.g., not `minioadmin`)
- [ ] **CORS_ORIGINS** - Set to actual frontend domain(s), not `*`
- [ ] **NODE_ENV** - Set to `production`
- [ ] **LOG_LEVEL** - Set to `warn` or `error`
- [ ] **DATABASE_SSL** - Set to `true`
- [ ] **DB_SYNCHRONIZE** - Set to `false` (use migrations)
- [ ] **Secrets Management** - Use Vault/KMS, not `.env` file
- [ ] **Rate Limiting** - Adjusted based on expected traffic

---

## 🐛 Troubleshooting

### App Won't Start

**Error:** `Configuration validation failed!`

**Solution:**
1. Check error message for specific variable(s)
2. Verify `.env` file exists and has correct values
3. Ensure no typos in variable names
4. Check value formats (e.g., PORT must be a number)

**Example:**
```bash
# ❌ Wrong
PORT=three-thousand

# ✅ Correct
PORT=3000
```

### Database Connection Failed

**Error:** `ECONNREFUSED` or `password authentication failed`

**Solution:**
1. Verify database is running: `docker compose ps`
2. Check connection details in `.env`
3. Test connection: `psql -h localhost -p 5432 -U postgres -d logistic_db`
4. Verify DATABASE_PASSWORD matches actual password

### Redis Connection Failed

**Error:** `ECONNREFUSED` or `Redis connection failed`

**Solution:**
1. Verify Redis is running: `docker compose ps`
2. Check REDIS_URL format: `redis://host:port`
3. Test connection: `redis-cli -h localhost -p 6379 ping`

### S3 Access Denied

**Error:** `Access Denied` or `InvalidAccessKeyId`

**Solution:**
1. Verify credentials are correct
2. Check bucket exists
3. For MinIO: `docker compose exec minio mc ls local/`
4. Verify S3_FORCE_PATH_STYLE=true for MinIO

### CORS Error

**Error:** Browser shows `CORS policy blocked`

**Solution:**
1. Add frontend origin to CORS_ORIGINS
2. Restart backend
3. Clear browser cache
4. Verify format: `http://localhost:3000` (no trailing slash)

---

## 📚 Additional Resources

- **Zod Documentation:** https://zod.dev/
- **NestJS Configuration:** https://docs.nestjs.com/techniques/configuration
- **TypeORM Configuration:** https://typeorm.io/data-source-options
- **Secrets Management:** [docs/secrets.md](./secrets.md)

---

**Last Updated:** 2025-10-05  
**Maintainer:** Backend Team
