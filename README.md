# Logistic Monorepo

[![CI](https://github.com/yourusername/logistic/actions/workflows/ci.yml/badge.svg)](https://github.com/yourusername/logistic/actions/workflows/ci.yml)

A modular monolith logistics management system built with TypeScript, pnpm workspaces, and modern tooling.

## � Documentation

### Architecture & Design
- **[Architecture Overview](./apps/backend/docs/architecture.md)** - System design, bounded contexts, request flow, event flow
- **[ADR-0001: Modular Monolith](./apps/backend/docs/adr/0001-modular-monolith.md)** - Why modular monolith vs microservices
- **[ADR-0002: Tech Stack](./apps/backend/docs/adr/0002-tech-stack-nest-postgres-redis-s3.md)** - NestJS, PostgreSQL, Redis, S3 choices
- **[ADR-0003: Background Jobs](./apps/backend/docs/adr/0003-jobs-bullmq.md)** - BullMQ for async processing
- **[ADR-0004: Security Baseline](./apps/backend/docs/adr/0004-security-baseline.md)** - Security hardening decisions

### Configuration & Operations
- **[Configuration Guide](./apps/backend/docs/configuration.md)** - Environment variables reference
- **[Secrets Management](./apps/backend/docs/secrets.md)** - Vault/KMS strategy and rotation policies
- **[Security & Observability](./apps/backend/SECURITY-OBSERVABILITY.md)** - Helmet, CORS, rate limiting, logging

### Development Guides
- **[Database Setup](./apps/backend/DATABASE.md)** - PostgreSQL setup and migrations
- **[Testing Setup](./apps/backend/TESTING-SETUP.md)** - Vitest configuration and test patterns
- **[CI/CD Pipeline](./.github/CI-PIPELINE.md)** - GitHub Actions workflow documentation
- **[Quick Test Reference](./apps/backend/QUICK-TEST-REFERENCE.md)** - Common test commands

### Project Information
- **[Contributing Guidelines](./CONTRIBUTING.md)** - How to contribute
- **[Security Policy](./SECURITY.md)** - Reporting vulnerabilities
- **[Code Owners](./CODEOWNERS)** - Module ownership

## �📁 Workspace Layout

```
logistic/
├── apps/
│   ├── frontend/         # Next.js landing page
│   └── backend/          # NestJS API (modular monolith)
│       ├── src/
│       │   ├── modules/  # 13 bounded contexts (auth, shipments, payments, etc.)
│       │   ├── common/   # Shared infrastructure (config, logging, filters)
│       │   ├── database/ # TypeORM entities, migrations, seeds
│       │   ├── infra/    # Redis, S3 infrastructure
│       │   └── jobs/     # BullMQ job queues and processors
│       └── docs/         # Architecture docs and ADRs
├── packages/
│   └── shared/           # Shared utilities, types, and schemas
└── .github/              # CI/CD workflows and documentation
```

## 🚀 Quick Start

### Prerequisites

- **Docker Desktop** (recommended) OR
- **Node.js** >= 20.0.0 + **pnpm** >= 8.0.0 + **PostgreSQL** >= 14 + **Redis** >= 7

### Option 1: Docker (Recommended)

Start the entire stack (backend, PostgreSQL, Redis, MinIO) with one command:

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Start all services
docker compose up -d

# 3. Create MinIO bucket
docker compose exec minio mc alias set local http://localhost:9000 minioadmin minioadmin
docker compose exec minio mc mb local/logistic-documents --ignore-existing

# 4. Run database migrations
docker compose exec backend pnpm db:migrate

# 5. Verify health
curl http://localhost:3000/health
```

**Available Services:**
- Backend API: http://localhost:3000
- Swagger Docs: http://localhost:3000/docs
- MinIO Console: http://localhost:9001 (minioadmin/minioadmin)

**📖 Full Docker Guide:** [DOCKER-QUICKSTART.md](./DOCKER-QUICKSTART.md)

**🛠️ Shortcuts (with Make):**
```bash
make up              # Start all services
make down            # Stop all services
make logs-backend    # View backend logs
make migrate         # Run migrations
make test            # Run tests
make help            # Show all commands
```

### Option 2: Manual Setup

```bash
# 1. Install pnpm globally (if needed)
npm install -g pnpm

# 2. Install dependencies
pnpm install

# 3. Configure environment
cp apps/backend/.env.example apps/backend/.env
# Edit .env with your PostgreSQL/Redis credentials

# 4. Setup database
cd apps/backend
pnpm db:create    # Create database
pnpm db:migrate   # Run migrations

# 5. Start development server
pnpm dev

# 6. Verify health (in another terminal)
curl http://localhost:3000/health
```

**Next Steps:**
1. Read [Architecture Overview](./apps/backend/docs/architecture.md) to understand the system design
2. Check [Configuration Guide](./apps/backend/docs/configuration.md) for all environment variables
3. Review [Testing Setup](./apps/backend/TESTING-SETUP.md) to run tests

## 📦 Technology Stack

### Backend (NestJS Modular Monolith)
- **Framework**: NestJS 10.3 (TypeScript-first, DI, modular architecture)
- **Database**: PostgreSQL 14+ (ACID transactions, JSONB, full-text search)
- **Cache/Jobs**: Redis 7+ (caching, sessions, BullMQ job queues)
- **Storage**: AWS S3 / MinIO (documents, contracts, evidence)
- **ORM**: TypeORM (entities, migrations, query builder)
- **Authentication**: JWT with bcrypt (secure password hashing)
- **Validation**: Zod (config) + class-validator (DTOs)
- **Testing**: Vitest (unit/integration tests)
- **Logging**: Pino (structured JSON logging)

### Frontend (Landing Page)
- **Framework**: Next.js 14 (App Router, Server Components)
- **Styling**: Tailwind CSS + shadcn/ui components
- **Animations**: Framer Motion (respects `prefers-reduced-motion`)
- **Fonts**: Inter (body), Sora (headings)

### Infrastructure
- **CI/CD**: GitHub Actions (lint, test, build, Docker)
- **Containerization**: Docker + Docker Compose
- **Package Manager**: pnpm 8+ (workspaces, fast, efficient)
- **Code Quality**: ESLint, Prettier, Husky, lint-staged, Commitlint

**Rationale:** See [ADR-0002: Tech Stack Selection](./apps/backend/docs/adr/0002-tech-stack-nest-postgres-redis-s3.md)

## 🛠️ Development Scripts

### Root Level Commands

```bash
# Development
pnpm dev              # Run frontend dev server
pnpm build            # Build all packages

# Code Quality
pnpm lint             # Lint all packages
pnpm lint:fix         # Lint and auto-fix issues
pnpm format           # Format all files with Prettier
pnpm format:check     # Check formatting (CI)
pnpm type-check       # Type check all packages

# Testing (backend)
pnpm test             # Run all tests
pnpm test:watch       # Run tests in watch mode
pnpm test:cov         # Run tests with coverage
```

### Backend-Specific Commands

```bash
cd apps/backend

# Development
pnpm dev              # Start dev server with hot reload
pnpm build            # Build for production
pnpm start            # Start production server

# Database
pnpm db:create        # Create database
pnpm db:migrate       # Run migrations
pnpm db:migrate:create # Create new migration
pnpm db:seed          # Seed database

# Testing
pnpm test             # Run all tests
pnpm test:watch       # Watch mode
pnpm test:cov         # Generate coverage report
pnpm test:e2e         # Run e2e tests

# Code Quality
pnpm lint             # Lint backend code
pnpm type-check       # TypeScript type checking
```

### Package-Level Execution

```bash
# Run command in specific package
pnpm --filter @logistic/backend [command]
pnpm --filter @logistic/shared [command]

# Examples
pnpm --filter @logistic/backend test
pnpm --filter @logistic/shared build
```

## 🔧 Code Quality & CI/CD

### Automated CI Pipeline

Every push triggers a comprehensive GitHub Actions workflow:

1. **Lint** - ESLint + Prettier checks
2. **Type Check** - TypeScript compilation across all packages
3. **Test** - Vitest unit tests with coverage
4. **Build** - Production build verification
5. **Docker** - Multi-stage Docker image build
6. **Security** - Dependency vulnerability scanning (planned)

**Features:**
- ✅ Parallel job execution (fast feedback)
- ✅ Caching (pnpm store, workspace, Docker layers)
- ✅ Coverage reports uploaded as artifacts
- ✅ Fail-fast on critical errors

**📖 Details:** [CI Pipeline Documentation](./.github/CI-PIPELINE.md)

### Code Quality Tools

- **TypeScript**: Strict mode with comprehensive compiler options
- **ESLint**: TypeScript-aware linting with recommended rules
- **Prettier**: Consistent code formatting (single quotes, 2 spaces, no trailing commas)
- **EditorConfig**: Cross-editor consistency

### Git Workflow

- **Husky**: Git hooks for pre-commit and commit-msg
- **lint-staged**: Run linters on staged files only (faster)
- **Commitlint**: Enforce [Conventional Commits](https://www.conventionalcommits.org/)

**Commit Message Format:**
```
type(scope?): subject

Examples:
feat(auth): add JWT refresh token rotation
fix(payments): handle Stripe webhook timeout
docs(adr): document modular monolith decision
test(bids): add expiry processor unit tests
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`

### Pre-commit Hooks

Every commit triggers:
1. **lint-staged**: ESLint + Prettier on staged files
2. **commitlint**: Validate commit message format

## 🏗️ Architecture Overview

The Logistic platform is a **modular monolith** with clear bounded contexts:

### Bounded Contexts (13 Modules)

1. **Authentication & Authorization** - JWT auth, RBAC, user sessions
2. **User Management** - User profiles, preferences, account settings
3. **Company Management** - Shipper/carrier profiles, verification
4. **Shipment Management** - Shipment lifecycle, status tracking
5. **Bid Management** - Carrier bids, acceptance, expiration
6. **Contract Management** - Contract creation, terms, execution
7. **Tracking** - Real-time location tracking, ETAs
8. **Payment Processing** - Payment collection, authorization, refunds
9. **Payout Management** - Carrier payouts, batch processing
10. **Dispute Resolution** - Dispute creation, investigation, resolution
11. **Notifications** - Multi-channel notifications (email, SMS, push)
12. **Reporting & Analytics** - Business intelligence, dashboards
13. **Admin Operations** - System administration, moderation

### Key Design Principles

- **Domain-Driven Design**: Explicit bounded contexts with clear interfaces
- **Separation of Concerns**: Infrastructure, domain logic, API layers separated
- **Type Safety**: End-to-end TypeScript with strict type checking
- **Configuration as Code**: Centralized Zod-validated configuration
- **Security by Default**: Helmet, CORS allowlist, rate limiting, JWT
- **Observability**: Structured logging (Pino), request tracing (x-request-id)

### Request Flow

```
HTTP Request
  → Helmet (security headers)
  → CORS validation
  → Rate limiting
  → Request ID middleware
  → JWT authentication (Guards)
  → DTO validation (Pipes)
  → Controller
  → Service (business logic)
  → Repository (database)
  → Response
```

### Event Flow (Async with BullMQ)

```
Business Event
  → Service emits event
  → BullMQ Queue (Redis-backed)
  → Job Processor
  → Background task execution
  → Follow-up events
```

**📖 Full Details:** See [Architecture Documentation](./apps/backend/docs/architecture.md)
├── .husky/                 # Git hooks
├── apps/
│   └── backend/
│       ├── src/
│       │   └── index.ts    # Backend entry point
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── shared/
│       ├── src/
│       │   └── index.ts    # Shared utilities
│       ├── package.json
│       └── tsconfig.json
├── app/                    # Next.js app (existing)
├── components/             # React components (existing)
├── lib/                    # Utilities (existing)
├── .editorconfig
├── .eslintrc.cjs
├── .gitattributes
├── .gitignore
├── .prettierrc
├── .prettierignore
├── commitlint.config.cjs
├── pnpm-workspace.yaml     # Workspace configuration
├── tsconfig.base.json      # Base TypeScript config
├── package.json            # Root package.json
├── CONTRIBUTING.md
├── SECURITY.md
├── CODEOWNERS
└── LICENSE
```

##  License

MIT License - see [LICENSE](./LICENSE) file for details.

## 🤝 Contributing

We welcome contributions! Please read our [Contributing Guidelines](./CONTRIBUTING.md) for:
- Code of conduct
- Development workflow
- Pull request process
- Coding standards

## 🔒 Security

Found a security vulnerability? Please review our [Security Policy](./SECURITY.md) for responsible disclosure.

**DO NOT** open public issues for security vulnerabilities.

---

**Built with ❤️ using TypeScript, NestJS, Next.js, and modern best practices**

