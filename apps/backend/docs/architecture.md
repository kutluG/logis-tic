# Architecture Overview

**Version:** 1.0  
**Last Updated:** October 2025  
**Status:** MVP - Active Development

## Table of Contents

- [Overview](#overview)
- [Architectural Pattern](#architectural-pattern)
- [Bounded Contexts](#bounded-contexts)
- [Request Flow](#request-flow)
- [Event Flow](#event-flow)
- [Error Handling Model](#error-handling-model)
- [Logging Strategy](#logging-strategy)
- [API Versioning](#api-versioning)
- [Environments](#environments)
- [Technology Stack](#technology-stack)
- [Related Documentation](#related-documentation)

---

## Overview

The Logistic platform is a **modular monolith** that provides a marketplace for logistics services, connecting shippers with carriers. The system handles shipment creation, bidding, contract management, tracking, payments, and dispute resolution.

**Key Design Principles:**
- **Domain-Driven Design**: Clear bounded contexts with explicit boundaries
- **Separation of Concerns**: Infrastructure, domain logic, and API layers are separated
- **Type Safety**: Full TypeScript with strict type checking
- **Configuration as Code**: Centralized, validated configuration with Zod schemas
- **Security by Default**: Helmet, CORS, rate limiting, JWT authentication
- **Observability**: Structured logging, request tracing, health checks

---

## Architectural Pattern

### Modular Monolith

We use a **modular monolith** architecture where the application is deployed as a single unit but structured internally as independent modules with clear boundaries.

**Structure:**
```
apps/backend/src/
├── main.ts                    # Application bootstrap
├── app.module.ts              # Root module orchestration
├── common/                    # Shared infrastructure
│   ├── config/               # Centralized configuration
│   ├── filters/              # Global exception filters
│   ├── middleware/           # Cross-cutting concerns (request ID)
│   ├── logging/              # Structured logging (Pino)
│   └── dto/                  # Shared DTOs and validators
├── database/                  # Database layer
│   ├── entities/             # TypeORM entities
│   ├── migrations/           # Database migrations
│   └── seeds/                # Seed data
├── infra/                     # Infrastructure modules
│   ├── redis/                # Redis caching
│   └── storage/              # S3/MinIO storage
├── jobs/                      # Background job processing (BullMQ)
│   ├── queues/               # Queue configurations
│   └── processors/           # Job processors
├── health/                    # Health check module
└── modules/                   # Business modules (bounded contexts)
    ├── auth/                 # Authentication & Authorization
    ├── users/                # User Management
    ├── companies/            # Company Management
    ├── shipments/            # Shipment Management
    ├── bids/                 # Bid Management
    ├── contracts/            # Contract Management
    ├── tracking/             # Shipment Tracking
    ├── payments/             # Payment Processing
    ├── payouts/              # Payout Management
    ├── disputes/             # Dispute Resolution
    ├── notifications/        # Notifications
    ├── reporting/            # Reports & Analytics
    └── admin/                # Admin Operations
```

**Rationale:** See [ADR-0001: Modular Monolith](./adr/0001-modular-monolith.md)

---

## Bounded Contexts

Each module represents a **bounded context** with its own domain logic, entities, and API surface. Modules communicate through well-defined interfaces and avoid direct database access to other contexts.

### 1. **Authentication & Authorization** (`auth`)
- **Responsibility**: User authentication, JWT token management, role-based access control
- **Key Entities**: User credentials, refresh tokens, permissions
- **API Endpoints**: `/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout`
- **Dependencies**: Users module
- **Events Published**: `user.authenticated`, `user.registered`

### 2. **User Management** (`users`)
- **Responsibility**: User profiles, preferences, account settings
- **Key Entities**: User, UserProfile
- **API Endpoints**: `/users`, `/users/:id`, `/users/me`
- **Dependencies**: Auth module
- **Events Published**: `user.created`, `user.updated`, `user.deleted`

### 3. **Company Management** (`companies`)
- **Responsibility**: Company profiles (shippers and carriers), verification, business details
- **Key Entities**: Company, CompanyVerification
- **API Endpoints**: `/companies`, `/companies/:id`, `/companies/:id/verify`
- **Dependencies**: Users module
- **Events Published**: `company.created`, `company.verified`, `company.updated`

### 4. **Shipment Management** (`shipments`)
- **Responsibility**: Shipment creation, lifecycle management, status updates
- **Key Entities**: Shipment, ShipmentDetails, ShipmentStatus
- **API Endpoints**: `/shipments`, `/shipments/:id`, `/shipments/:id/status`
- **Dependencies**: Companies, Users
- **Events Published**: `shipment.created`, `shipment.updated`, `shipment.cancelled`, `shipment.delivered`

### 5. **Bid Management** (`bids`)
- **Responsibility**: Carrier bids on shipments, bid evaluation, acceptance/rejection
- **Key Entities**: Bid, BidStatus
- **API Endpoints**: `/bids`, `/shipments/:id/bids`, `/bids/:id/accept`
- **Dependencies**: Shipments, Companies
- **Events Published**: `bid.created`, `bid.accepted`, `bid.rejected`, `bid.expired`
- **Jobs**: `bids-expiry` (auto-expire old bids)

### 6. **Contract Management** (`contracts`)
- **Responsibility**: Contract creation, terms, execution, completion
- **Key Entities**: Contract, ContractTerms
- **API Endpoints**: `/contracts`, `/contracts/:id`, `/contracts/:id/complete`
- **Dependencies**: Bids, Shipments, Companies
- **Events Published**: `contract.created`, `contract.executed`, `contract.completed`, `contract.terminated`

### 7. **Shipment Tracking** (`tracking`)
- **Responsibility**: Real-time location tracking, status updates, ETAs
- **Key Entities**: TrackingEvent, Location
- **API Endpoints**: `/tracking/:shipmentId`, `/tracking/:shipmentId/events`
- **Dependencies**: Shipments
- **Events Published**: `tracking.updated`, `tracking.location_changed`

### 8. **Payment Processing** (`payments`)
- **Responsibility**: Payment collection, authorization, capture, refunds
- **Key Entities**: Payment, PaymentMethod, Transaction
- **API Endpoints**: `/payments`, `/payments/:id/capture`, `/payments/:id/refund`
- **Dependencies**: Contracts, Companies
- **Events Published**: `payment.created`, `payment.captured`, `payment.refunded`, `payment.failed`
- **Jobs**: `payments-reauth` (re-authorize expiring holds)

### 9. **Payout Management** (`payouts`)
- **Responsibility**: Carrier payouts, batch processing, payout schedules
- **Key Entities**: Payout, PayoutBatch
- **API Endpoints**: `/payouts`, `/payouts/batch`, `/payouts/:id`
- **Dependencies**: Payments, Contracts, Companies
- **Events Published**: `payout.created`, `payout.processed`, `payout.failed`
- **Jobs**: `payout-batch` (process scheduled payouts)

### 10. **Dispute Resolution** (`disputes`)
- **Responsibility**: Dispute creation, investigation, resolution, escalation
- **Key Entities**: Dispute, DisputeResolution, DisputeEvidence
- **API Endpoints**: `/disputes`, `/disputes/:id`, `/disputes/:id/resolve`
- **Dependencies**: Contracts, Shipments, Payments
- **Events Published**: `dispute.created`, `dispute.updated`, `dispute.resolved`

### 11. **Notifications** (`notifications`)
- **Responsibility**: Multi-channel notifications (email, SMS, push), preferences
- **Key Entities**: Notification, NotificationPreference
- **API Endpoints**: `/notifications`, `/notifications/preferences`
- **Dependencies**: Users
- **Events Subscribed**: All business events
- **Jobs**: Notification delivery (async)

### 12. **Reporting & Analytics** (`reporting`)
- **Responsibility**: Business intelligence, reports, dashboards, metrics
- **Key Entities**: Report, ReportTemplate
- **API Endpoints**: `/reports`, `/reports/:type`, `/reports/analytics`
- **Dependencies**: All modules (read-only)
- **Events Published**: None (read-only)

### 13. **Admin Operations** (`admin`)
- **Responsibility**: System administration, moderation, configuration
- **Key Entities**: AdminAction, SystemSettings
- **API Endpoints**: `/admin/users`, `/admin/companies`, `/admin/disputes`
- **Dependencies**: All modules
- **Events Published**: `admin.action.taken`

---

## Request Flow

### HTTP Request Lifecycle

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. Ingress                                                          │
│    ├─ Helmet (security headers)                                     │
│    ├─ CORS validation                                               │
│    └─ Rate limiting                                                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 2. Middleware Layer                                                 │
│    ├─ Request ID generation (x-request-id)                          │
│    ├─ Pino HTTP logger (request logging)                            │
│    └─ Body parsing (JSON)                                           │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 3. NestJS Pipeline                                                  │
│    ├─ Guards (JWT authentication, role-based authorization)         │
│    ├─ Interceptors (logging, response transformation)               │
│    └─ Pipes (validation, transformation)                            │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 4. Controller Layer                                                 │
│    ├─ Route matching                                                │
│    ├─ Parameter extraction & validation                             │
│    └─ DTO validation (class-validator)                              │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 5. Service Layer (Business Logic)                                  │
│    ├─ Domain logic execution                                        │
│    ├─ Cross-module communication (via interfaces)                   │
│    └─ Event emission (for async workflows)                          │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 6. Repository/Data Layer                                           │
│    ├─ TypeORM repositories                                          │
│    ├─ Database queries (PostgreSQL)                                 │
│    ├─ Cache checks (Redis)                                          │
│    └─ File storage (S3/MinIO)                                       │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 7. Response Flow                                                    │
│    ├─ Service returns result                                        │
│    ├─ Controller serializes response                                │
│    ├─ Interceptors transform (logging, timing)                      │
│    └─ Response sent to client                                       │
└─────────────────────────────────────────────────────────────────────┘
```

### Example: Create Shipment Flow

```typescript
// 1. Client Request
POST /api/v1/shipments
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "origin": "New York, NY",
  "destination": "Los Angeles, CA",
  "pickupDate": "2025-10-15T09:00:00Z",
  "weight": 1000,
  "description": "Electronics"
}

// 2. Middleware: Request ID added
x-request-id: 550e8400-e29b-41d4-a716-446655440000

// 3. Guards: JWT validated, user identified
User: { id: 123, role: 'shipper', companyId: 456 }

// 4. Pipes: DTO validation
CreateShipmentDto validated ✓

// 5. Controller: ShipmentsController.create()
→ ShipmentsService.create(dto, userId)

// 6. Service: Business logic
→ Validate company belongs to user
→ Create shipment entity
→ Save to database
→ Emit event: shipment.created

// 7. Response
201 Created
{
  "id": 789,
  "status": "pending",
  "origin": "New York, NY",
  "destination": "Los Angeles, CA",
  "createdAt": "2025-10-05T12:00:00Z"
}
```

---

## Event Flow

### Asynchronous Processing with BullMQ

Events are processed asynchronously using **BullMQ** (Redis-backed job queues) for:
- Long-running operations
- Background tasks
- Scheduled jobs
- Event-driven workflows

**Queue Architecture:**
```
┌─────────────────────────────────────────────────────────────────────┐
│ Business Event (e.g., bid.created)                                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ Service Layer emits event                                          │
│ → EventEmitter or direct queue enqueue                             │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ BullMQ Queue (Redis)                                               │
│ ├─ bids-expiry: Expire old bids                                    │
│ ├─ payments-reauth: Re-authorize payment holds                     │
│ ├─ payout-batch: Process batch payouts                             │
│ └─ notifications-delivery: Send notifications                       │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────────┐
│ Job Processor                                                       │
│ ├─ Consumes job from queue                                          │
│ ├─ Executes business logic                                          │
│ ├─ Updates database                                                 │
│ ├─ Emits follow-up events (if needed)                               │
│ └─ Marks job complete/failed                                        │
└─────────────────────────────────────────────────────────────────────┘
```

**Current Queues:**
1. **`bids-expiry`**: Auto-expires bids after TTL
2. **`payments-reauth`**: Re-authorizes payment holds before expiry
3. **`payout-batch`**: Processes scheduled carrier payouts

**Planned Events** (future implementation):
- `notification.*` → Multi-channel notification delivery
- `tracking.location_changed` → Update ETAs, notify users
- `dispute.created` → Notify admin, freeze funds
- `contract.completed` → Trigger payout, send confirmation
- `payment.captured` → Update accounting, emit invoice

**Rationale:** See [ADR-0003: Background Jobs with BullMQ](./adr/0003-jobs-bullmq.md)

---

## Error Handling Model

### Global Exception Filter

All errors are caught by the `AllExceptionsFilter` and transformed into a consistent format:

```typescript
interface ErrorResponse {
  statusCode: number;        // HTTP status code
  message: string | string[]; // Human-readable error message
  error: string;             // Error type name
  timestamp: string;         // ISO 8601 timestamp
  path: string;              // Request path
  requestId?: string;        // Request ID for tracing
}
```

**Example Error Response:**
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "timestamp": "2025-10-05T12:00:00.000Z",
  "path": "/api/v1/shipments",
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Error Types

| Status Code | Error Type                | Usage                                      |
|-------------|---------------------------|--------------------------------------------|
| 400         | Bad Request               | Validation errors, malformed input         |
| 401         | Unauthorized              | Missing or invalid authentication          |
| 403         | Forbidden                 | Insufficient permissions                   |
| 404         | Not Found                 | Resource not found                         |
| 409         | Conflict                  | Business rule violation (e.g., duplicate)  |
| 422         | Unprocessable Entity      | Semantic validation errors                 |
| 429         | Too Many Requests         | Rate limit exceeded                        |
| 500         | Internal Server Error     | Unexpected server errors                   |
| 502         | Bad Gateway               | Upstream service failure                   |
| 503         | Service Unavailable       | Temporary unavailability (maintenance)     |

### Validation Errors

Validation errors from `class-validator` are automatically formatted:

```json
{
  "statusCode": 400,
  "message": [
    "weight must be a positive number",
    "pickupDate must be a valid ISO 8601 date string"
  ],
  "error": "Bad Request",
  "timestamp": "2025-10-05T12:00:00.000Z",
  "path": "/api/v1/shipments",
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Error Logging

All errors are logged with full context:
- Request ID
- User ID (if authenticated)
- Request method and path
- Stack trace (for 5xx errors)
- Sensitive data is masked

---

## Logging Strategy

### Structured Logging with Pino

We use **Pino** for high-performance structured logging with JSON output.

**Log Levels:**
- `fatal` (60): Application crash
- `error` (50): Error conditions (5xx errors, exceptions)
- `warn` (40): Warning conditions (4xx errors, deprecations)
- `info` (30): Informational messages (requests, events)
- `debug` (20): Debug information
- `trace` (10): Trace information

**Configuration:**
```typescript
// Environment-based log level
LOG_LEVEL=info  // production
LOG_LEVEL=debug // development
```

### Request Logging

Every HTTP request is logged with:
```json
{
  "level": 30,
  "time": 1696512000000,
  "msg": "request completed",
  "req": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "method": "POST",
    "url": "/api/v1/shipments",
    "headers": { "user-agent": "..." },
    "remoteAddress": "192.168.1.1"
  },
  "res": {
    "statusCode": 201
  },
  "responseTime": 45,
  "userId": 123
}
```

### Business Event Logging

Business-critical events are logged:
```typescript
logger.info({
  event: 'shipment.created',
  shipmentId: 789,
  userId: 123,
  companyId: 456,
  metadata: { origin: 'New York', destination: 'Los Angeles' }
}, 'Shipment created');
```

**Rationale:** See [ADR-0004: Security Baseline](./adr/0004-security-baseline.md)

---

## API Versioning

### URL-Based Versioning

We use **URL-based versioning** with the format `/api/v{N}/resource`.

**Current Version:** `v1`

**API Prefix:**
```
BASE_URL/api/v1/
```

**Examples:**
- `/api/v1/shipments`
- `/api/v1/bids`
- `/api/v1/payments`

**Version Lifecycle:**
1. **Active**: Current production version (v1)
2. **Deprecated**: Marked for removal (6-month notice)
3. **Sunset**: Removed from service

**Future Versions:**
- **v2**: Planned for Q2 2026 (breaking changes)
- Version migration guide will be provided

**Configuration:**
```typescript
// apps/backend/src/common/config/config.schema.ts
API_PREFIX=api/v1  // Current version
```

---

## Environments

### Environment Stages

| Environment | Purpose                  | Database          | Redis         | S3/Storage       | Secrets Management |
|-------------|--------------------------|-------------------|---------------|------------------|--------------------|
| **Development** | Local development    | Local PostgreSQL  | Local Redis   | MinIO (local)    | `.env` file        |
| **Staging**     | Pre-production testing | AWS RDS          | AWS ElastiCache | AWS S3          | HashiCorp Vault    |
| **Production**  | Live production      | AWS RDS (Multi-AZ) | AWS ElastiCache (Cluster) | AWS S3 (versioned) | AWS Secrets Manager |

### Environment Variables

All environments require the same configuration variables but with different values:

**Core Configuration:**
- `NODE_ENV`: `development` | `staging` | `production`
- `PORT`: Application port (default: 3000)
- `LOG_LEVEL`: `debug` | `info` | `warn` | `error`

**Database:**
- `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME`
- Or single `DATABASE_URL` connection string

**Redis:**
- `REDIS_URL`: Connection string (redis://host:port)
- `REDIS_PASSWORD`: Auth password (optional)

**S3/Storage:**
- `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET_NAME`

**Authentication:**
- `JWT_SECRET`: Token signing secret (min 32 chars)
- `JWT_EXPIRES_IN`: Token expiration (e.g., `15m`, `1h`)
- `BCRYPT_ROUNDS`: Password hashing rounds (8-15)

**Security:**
- `CORS_ORIGINS`: Allowed origins (comma-separated)
- `RATE_LIMIT_TTL`, `RATE_LIMIT_MAX`: Rate limiting config

**Documentation:**
- See [docs/configuration.md](./configuration.md) for full reference
- See [docs/secrets.md](./secrets.md) for secrets management strategy

---

## Technology Stack

### Core Framework
- **NestJS 10.3**: Progressive Node.js framework
- **TypeScript 5.4**: Type-safe JavaScript
- **Node.js 20**: LTS runtime

### Data & Persistence
- **PostgreSQL 14+**: Primary relational database
- **TypeORM**: ORM and migration management
- **Redis 7+**: Caching and session storage

### Background Jobs
- **BullMQ**: Redis-backed job queues
- **Job Processors**: Async event processing

### Storage
- **AWS S3** / **MinIO**: Object storage for documents

### Validation & Configuration
- **Zod**: Runtime schema validation
- **class-validator**: DTO validation
- **@nestjs/config**: Centralized configuration

### Security
- **Helmet**: Security headers
- **express-rate-limit**: Rate limiting
- **bcrypt**: Password hashing
- **jsonwebtoken**: JWT authentication

### Observability
- **Pino**: High-performance structured logging
- **pino-http**: HTTP request logging
- **Health Checks**: `/health` endpoint

### Testing
- **Vitest**: Unit and integration testing
- **Supertest**: API endpoint testing

### Build & Development
- **pnpm**: Fast package manager with workspaces
- **Nest CLI**: Code generation and build
- **Docker Compose**: Local development environment

**Rationale:** See [ADR-0002: Tech Stack Selection](./adr/0002-tech-stack-nest-postgres-redis-s3.md)

---

## Related Documentation

### Architecture Decision Records (ADRs)
- [ADR-0001: Modular Monolith Pattern](./adr/0001-modular-monolith.md)
- [ADR-0002: Tech Stack Selection](./adr/0002-tech-stack-nest-postgres-redis-s3.md)
- [ADR-0003: Background Jobs with BullMQ](./adr/0003-jobs-bullmq.md)
- [ADR-0004: Security Baseline](./adr/0004-security-baseline.md)

### Configuration & Operations
- [Configuration Reference](./configuration.md)
- [Secrets Management Strategy](./secrets.md)
- [Security & Observability](../SECURITY-OBSERVABILITY.md)

### Development Guides
- [Database Setup](../DATABASE.md)
- [Testing Setup](../TESTING-SETUP.md)
- [CI/CD Pipeline](../../../.github/CI-PIPELINE.md)

### Quick References
- [Quick Test Reference](../QUICK-TEST-REFERENCE.md)
- [Configuration Summary](./CONFIG-IMPLEMENTATION-SUMMARY.md)

---

**Document Control:**
- **Version:** 1.0
- **Author:** Development Team
- **Last Review:** October 2025
- **Next Review:** January 2026
