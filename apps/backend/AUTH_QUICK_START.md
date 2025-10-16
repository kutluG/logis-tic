# 🚀 Auth Implementation Quick Start

## ✅ Implementation Complete!

All core authentication and authorization features have been implemented:

- ✅ Email/password registration and login
- ✅ Argon2id password hashing (memoryCost=19456, timeCost=2, parallelism=1)
- ✅ JWT access tokens (15m TTL) + refresh tokens (7d TTL)
- ✅ Refresh token rotation with reuse detection
- ✅ Token family revocation
- ✅ Device fingerprinting (SHA-256)
- ✅ RBAC with role guards and decorators
- ✅ Rate limiting on /auth/login (5 req/min by IP)
- ✅ Failed login tracking
- ✅ User blocking support

## 📦 Next Steps

### 1. Add Environment Variables

Create or update `.env` file (generate secrets with `openssl rand -base64 32`):

```bash
# JWT & Auth
JWT_ACCESS_SECRET=<generate-secure-random-string-at-least-32-chars>
JWT_ACCESS_TTL=15m
JWT_REFRESH_SECRET=<generate-different-secure-random-string-at-least-32-chars>
JWT_REFRESH_TTL=7d
JWT_ISSUER=lojistik-auth
JWT_AUDIENCE=lojistik-app

# Argon2id Password Hashing
PASSWORD_HASH_MEMORY=19456
PASSWORD_HASH_TIME_COST=2
PASSWORD_HASH_PARALLELISM=1

# Throttler
THROTTLE_TTL=60
THROTTLE_LIMIT=100
```

### 2. Generate and Run Migration

```powershell
cd apps/backend
pnpm db:generate
# Review the generated migration in src/database/migrations/
pnpm db:migrate
```

### 3. Start the Server

```powershell
pnpm start:dev
```

### 4. Test the API

The API will be available at `http://localhost:3000/api/v1`

OpenAPI documentation: `http://localhost:3000/api/v1/docs`

#### Register a User

```bash
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecureP@ss123",
  "role": "SHIPPER"
}
```

#### Login

```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecureP@ss123"
}
```

Response:
```json
{
  "access_token": "eyJhbGci...",
  "refresh_token": "eyJhbGci..."
}
```

#### Get Current User

```bash
GET /api/v1/auth/me
Authorization: Bearer <access_token>
```

#### Refresh Token

```bash
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJhbGci..."
}
```

#### Logout

```bash
POST /api/v1/auth/logout
Content-Type: application/json

{
  "refresh_token": "eyJhbGci..."
}
```

#### Logout All Devices

```bash
POST /api/v1/auth/logout-all
Authorization: Bearer <access_token>
```

#### Test RBAC (Admin Only)

```bash
GET /api/v1/admin/ping
Authorization: Bearer <access_token>
```

## 📊 Database Schema

### Users Table
- `id` (uuid, PK)
- `email` (varchar, unique, indexed)
- `password_hash` (varchar)
- `role` (enum: SHIPPER, CARRIER_ADMIN, DRIVER, ADMIN, FINANCE, SUPPORT)
- `status` (enum: ACTIVE, BLOCKED, PENDING)
- `last_login_at` (timestamptz)
- Timestamps: `created_at`, `updated_at`

### Refresh Tokens Table
- `id` (uuid, PK)
- `jti` (uuid, indexed) - JWT ID
- `user_id` (uuid, FK to users, indexed)
- `token_hash` (varchar(64), indexed) - SHA-256 hash
- `issued_at` (timestamptz)
- `expires_at` (timestamptz)
- `ip` (varchar(45))
- `user_agent` (text)
- `device_fingerprint` (varchar(64))
- `is_revoked` (boolean)
- `replaced_by` (uuid, nullable) - For token family tracking

### Failed Login Attempts Table
- `id` (uuid, PK)
- `user_id` (uuid, nullable)
- `email_tried` (varchar, indexed)
- `ip` (varchar(45), indexed)
- `user_agent` (text)
- `timestamp` (timestamptz, indexed)

## 🔐 Security Features

### Password Security
- **Argon2id** algorithm (winner of Password Hashing Competition)
- Memory cost: 19MB (19456 KB)
- Time cost: 2 iterations
- Parallelism: 1 thread
- Constant-time verification

### Token Security
- **Separate secrets** for access and refresh tokens
- **Short-lived access tokens** (15 minutes)
- **Long-lived refresh tokens** (7 days) with rotation
- **SHA-256 hashing** of refresh tokens in database
- **Device fingerprinting** for additional security layer
- **Token family tracking** for reuse detection
- **Automatic revocation** of entire token family on reuse

### Rate Limiting
- **5 requests per minute** on /auth/login (by IP)
- **100 requests per minute** global default
- Configurable via environment variables

### RBAC (Role-Based Access Control)
- Role enforcement at route level
- `@Roles()` decorator for easy role checking
- `RolesGuard` validates user roles from JWT
- 6 roles: SHIPPER, CARRIER_ADMIN, DRIVER, ADMIN, FINANCE, SUPPORT

## 📝 API Endpoints

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|------------|-------------|
| POST | /auth/register | Public | - | Register new user |
| POST | /auth/login | Public | 5/min | Login user |
| POST | /auth/refresh | Public | - | Refresh access token |
| POST | /auth/logout | Public | - | Revoke single token |
| POST | /auth/logout-all | Protected | - | Revoke all user tokens |
| GET | /auth/me | Protected | - | Get current user |
| GET | /admin/ping | Admin Only | - | RBAC example |

## 🧪 Testing

### Manual Testing with curl

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecureP@ss123"}'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecureP@ss123"}'

# Get profile (replace <TOKEN> with access_token from login)
curl -X GET http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer <TOKEN>"
```

### Unit Tests (TODO)

```bash
pnpm test
```

### Integration Tests (TODO)

```bash
pnpm test:contract
```

## 🎯 Password Requirements

Passwords must:
- Be at least 8 characters long
- Contain at least one uppercase letter
- Contain at least one lowercase letter
- Contain at least one number
- Contain at least one special character

## ⚠️ Error Codes

| Code | Description |
|------|-------------|
| `AUTH_INVALID_CREDENTIALS` | Invalid email or password |
| `AUTH_TOKEN_EXPIRED` | Token has expired |
| `AUTH_TOKEN_REUSED` | Refresh token reuse detected |
| `AUTH_REFRESH_REVOKED` | Refresh token has been revoked |
| `AUTH_RATE_LIMITED` | Too many requests |
| `AUTH_USER_BLOCKED` | User account is blocked |
| `AUTH_EMAIL_ALREADY_EXISTS` | Email already registered |
| `AUTH_INVALID_TOKEN` | Invalid token format |
| `AUTH_USER_NOT_FOUND` | User not found |

## 🔍 Monitoring & Maintenance

### Token Cleanup Job (Optional)

The `RefreshTokenService.cleanupExpiredTokens()` method can be called periodically to remove expired tokens from the database. You can set up a cron job using BullMQ:

```typescript
// Add to jobs module
@Processor('auth')
export class AuthJobProcessor {
  @Cron('0 0 * * *') // Daily at midnight
  async cleanupExpiredTokens() {
    const count = await this.refreshTokenService.cleanupExpiredTokens();
    this.logger.log(`Cleaned up ${count} expired refresh tokens`);
  }
}
```

### Failed Login Monitoring

Monitor the `failed_login_attempts` table for suspicious activity:

```sql
-- Top 10 IPs with most failed login attempts
SELECT ip, COUNT(*) as attempts
FROM failed_login_attempts
WHERE timestamp > NOW() - INTERVAL '1 hour'
GROUP BY ip
ORDER BY attempts DESC
LIMIT 10;
```

## 📚 Additional Resources

- [Argon2 Documentation](https://github.com/P-H-C/phc-winner-argon2)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [NestJS Security Documentation](https://docs.nestjs.com/security/authentication)

## 🎉 You're Ready!

Your authentication system is now fully implemented with enterprise-grade security features. Happy coding! 🚀
