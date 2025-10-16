# NestJS Backend

NestJS backend application for the Logistic marketplace platform.

## Features

- **API Versioning**: All endpoints under `/api/v1`
- **Health Check**: GET `/health` returns status, version, and uptime
- **Config Management**: Type-safe configuration with Zod validation
- **Logging**: Pino logger with structured JSON logging
- **Request Tracing**: Request ID propagation with x-request-id header
- **Error Handling**: Global exception filter with consistent error shapes
- **API Documentation**: Swagger/OpenAPI at `/docs` (development only)
- **Security**: Helmet (disabled x-powered-by, CSP, HSTS), CORS allowlist, rate limiting
- **Validation**: Class-validator with global validation pipe
- **Observability**: Logger interceptor with latency tracking

## Modules

- **auth** - Authentication & Authorization
- **users** - User Management
- **companies** - Company Management
- **shipments** - Shipment Management
- **bids** - Bid Management
- **contracts** - Contract Management
- **tracking** - Shipment Tracking
- **payments** - Payment Processing
- **payouts** - Payout Management
- **disputes** - Dispute Resolution
- **notifications** - Notifications
- **admin** - Admin Operations
- **reporting** - Reports & Analytics

Each module includes a placeholder controller and service with a `ping` endpoint.

## Setup

```bash
# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Start development server
pnpm start:dev
```

## Scripts

```bash
pnpm build          # Build the application
pnpm start          # Start production server
pnpm start:dev      # Start development server with watch mode
pnpm start:debug    # Start debug mode
pnpm lint           # Lint code
pnpm lint:fix       # Fix linting issues
pnpm format         # Format code
```

## API Endpoints

### Health Check
- `GET /health` - Health check endpoint

### Module Ping Endpoints
- `GET /api/v1/auth/ping`
- `GET /api/v1/users/ping`
- `GET /api/v1/companies/ping`
- `GET /api/v1/shipments/ping`
- `GET /api/v1/bids/ping`
- `GET /api/v1/contracts/ping`
- `GET /api/v1/tracking/ping`
- `GET /api/v1/payments/ping`
- `GET /api/v1/payouts/ping`
- `GET /api/v1/disputes/ping`
- `GET /api/v1/notifications/ping`
- `GET /api/v1/admin/ping`
- `GET /api/v1/reporting/ping`

### API Documentation
- `GET /docs` - Swagger UI (development only)

## Environment Variables

See `.env.example` for all available environment variables.

### Key Environment Variables

#### Security & CORS
- `CORS_ORIGINS` - Comma-separated list of allowed origins (e.g., `http://localhost:3000,http://localhost:3001`)
- `CORS_ORIGIN` - Single origin (deprecated, use CORS_ORIGINS)

#### Rate Limiting
- `RATE_LIMIT_TTL` - Rate limit window in milliseconds (default: 900000 = 15 minutes)
- `RATE_LIMIT_MAX` - Maximum requests per window (default: 100)
- `RATE_LIMIT_SKIP_HEALTH` - Skip rate limiting for /health endpoint (default: true)
- `RATE_LIMIT_SKIP_DOCS` - Skip rate limiting for /docs/* endpoints (default: true)

For comprehensive security and observability documentation, see [SECURITY-OBSERVABILITY.md](./SECURITY-OBSERVABILITY.md).

## Project Structure

```
src/
├── common/
│   ├── config/          # Configuration module with Zod validation
│   ├── dto/             # Common DTOs
│   ├── filters/         # Global exception filters
│   ├── logging/         # Logging configuration
│   └── middleware/      # Request ID middleware
├── health/              # Health check module
├── modules/             # Feature modules
│   ├── auth/
│   ├── users/
│   ├── companies/
│   ├── shipments/
│   ├── bids/
│   ├── contracts/
│   ├── tracking/
│   ├── payments/
│   ├── payouts/
│   ├── disputes/
│   ├── notifications/
│   ├── admin/
│   └── reporting/
├── app.module.ts        # Root application module
└── main.ts              # Application entry point
```

## Tech Stack

- **Framework**: NestJS 10.x
- **Language**: TypeScript
- **Validation**: class-validator, class-transformer, Zod
- **Logging**: Pino
- **Documentation**: Swagger/OpenAPI
- **Security**: Helmet, express-rate-limit

## Development

The application uses:
- Global validation pipe for automatic DTO validation
- Global exception filter for consistent error responses
- Request ID middleware for request tracing
- Pino logger with JSON output
- Swagger documentation for API exploration

## Next Steps

1. Implement authentication (JWT, sessions, etc.)
2. Add database integration (Prisma, TypeORM, etc.)
3. Implement business logic in each module
4. Add unit and e2e tests
5. Configure CI/CD pipeline
