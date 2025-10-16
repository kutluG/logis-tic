# Docker Development Environment

This document describes the Docker-based local development setup for the logistics platform backend.

## Overview

The Docker stack includes:
- **PostgreSQL 14**: Main database
- **Redis 7**: Cache and job queue storage
- **MinIO**: S3-compatible object storage
- **Backend**: NestJS application

## Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Make (optional, for convenience commands)

### Setup Steps

1. **Copy environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Start all services:**
   ```bash
   docker compose up -d
   # OR with Make
   make up
   ```

3. **Wait for services to be healthy:**
   ```bash
   docker compose ps
   ```

4. **Create MinIO bucket:**
   ```bash
   make create-bucket
   # OR manually
   docker compose exec minio mc alias set local http://localhost:9000 minioadmin minioadmin
   docker compose exec minio mc mb local/logistic-documents --ignore-existing
   ```

5. **Run database migrations:**
   ```bash
   make migrate
   # OR manually
   docker compose exec backend pnpm db:migrate
   ```

6. **Seed database (optional):**
   ```bash
   make seed
   # OR manually
   docker compose exec backend pnpm db:seed
   ```

7. **Access services:**
   - Backend API: http://localhost:3000
   - MinIO Console: http://localhost:9001 (admin/admin)
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

## Makefile Commands

The `Makefile` provides convenient shortcuts:

### Service Management
- `make up` - Start all services
- `make down` - Stop all services
- `make restart` - Restart all services
- `make ps` - List running containers
- `make build` - Rebuild all services
- `make build-backend` - Rebuild backend only
- `make clean` - Remove containers and volumes

### Logs
- `make logs` - View all logs
- `make logs-backend` - Backend logs only
- `make logs-postgres` - PostgreSQL logs
- `make logs-redis` - Redis logs
- `make logs-minio` - MinIO logs

### Database Operations
- `make migrate` - Run database migrations
- `make seed` - Seed database

### Development
- `make shell-backend` - Open shell in backend container
- `make shell-db` - Open psql in database
- `make redis-cli` - Open Redis CLI
- `make test-backend` - Run tests

### Storage
- `make create-bucket` - Create MinIO bucket

## Architecture

### Multi-Stage Dockerfile

The backend uses a multi-stage build:

**Stage 1: Builder**
- Base: `node:20-alpine`
- Installs pnpm via corepack
- Copies workspace structure
- Installs all dependencies
- Builds shared package
- Builds backend
- Prunes to production dependencies

**Stage 2: Runner**
- Base: `node:20-alpine`
- Installs `dumb-init` for signal handling
- Creates non-root user (nestjs:nodejs)
- Copies built application and production deps
- Copies TypeORM source files for migrations
- Health check on /health endpoint
- Runs as non-root user

### Service Dependencies

```
backend
├── postgres (healthy)
├── redis (healthy)
└── minio (healthy)
```

The backend waits for all dependencies to be healthy before starting.

### Health Checks

All services have health checks:
- **PostgreSQL**: `pg_isready`
- **Redis**: `redis-cli ping`
- **MinIO**: `mc ready local`
- **Backend**: HTTP GET /health (expects 200)

## Environment Variables

See `.env.example` for all available variables. Key variables:

### Database
- `DB_HOST` - Database host (default: postgres)
- `DB_PORT` - Database port (default: 5432)
- `DB_USERNAME` - Database user
- `DB_PASSWORD` - Database password
- `DB_DATABASE` - Database name

### Redis
- `REDIS_URL` - Redis connection URL (default: redis://redis:6379)

### S3/MinIO
- `S3_ENDPOINT` - S3 endpoint URL (default: http://minio:9000)
- `S3_REGION` - S3 region (default: us-east-1)
- `S3_ACCESS_KEY` - Access key (default: minioadmin)
- `S3_SECRET_KEY` - Secret key (default: minioadmin)
- `S3_BUCKET` - Bucket name (default: logistic-documents)
- `S3_FORCE_PATH_STYLE` - Path-style URLs (default: true for MinIO)

### Security
- `JWT_SECRET` - JWT signing key (**CHANGE IN PRODUCTION**)
- `JWT_EXPIRES_IN` - Token expiration (default: 7d)
- `BCRYPT_ROUNDS` - Password hashing rounds (default: 10)

### CORS
- `CORS_ORIGIN` - Allowed origin (default: http://localhost:3001)

### Rate Limiting
- `THROTTLE_TTL` - Rate limit window (default: 60000ms)
- `THROTTLE_LIMIT` - Max requests per window (default: 100)

## Development Workflow

### Making Code Changes

1. Code changes are automatically reflected (if using volumes):
   ```yaml
   volumes:
     - ./apps/backend:/app/apps/backend
   ```

2. Rebuild if needed:
   ```bash
   make build-backend
   make restart
   ```

### Running Migrations

Create a new migration:
```bash
docker compose exec backend pnpm migration:create -- apps/backend/src/database/migrations/YourMigrationName
```

Run migrations:
```bash
make migrate
```

Revert last migration:
```bash
docker compose exec backend pnpm migration:revert
```

### Testing

Run all tests:
```bash
make test-backend
```

Run with coverage:
```bash
docker compose exec backend pnpm test:cov
```

### Debugging

View backend logs:
```bash
make logs-backend
```

Shell into backend:
```bash
make shell-backend
```

Check database:
```bash
make shell-db
# Then run SQL queries
SELECT * FROM users LIMIT 10;
```

Check Redis:
```bash
make redis-cli
# Then run Redis commands
KEYS *
```

## Troubleshooting

### Backend won't start

1. Check logs:
   ```bash
   make logs-backend
   ```

2. Verify dependencies are healthy:
   ```bash
   docker compose ps
   ```

3. Check environment variables:
   ```bash
   docker compose exec backend env | grep DB_
   ```

### Database connection issues

1. Ensure PostgreSQL is healthy:
   ```bash
   docker compose ps postgres
   ```

2. Test connection:
   ```bash
   make shell-db
   ```

3. Check credentials in `.env`

### MinIO access issues

1. Verify bucket exists:
   ```bash
   docker compose exec minio mc ls local/
   ```

2. Recreate bucket:
   ```bash
   make create-bucket
   ```

3. Check MinIO console: http://localhost:9001

### Redis connection issues

1. Test Redis:
   ```bash
   make redis-cli
   PING
   ```

2. Check backend Redis config in logs

### Build failures

1. Clean everything:
   ```bash
   make clean
   ```

2. Rebuild from scratch:
   ```bash
   make build
   make up
   ```

3. Check for Docker disk space:
   ```bash
   docker system df
   ```

## Performance Tips

### Build Cache
- The Dockerfile uses multi-stage builds for optimal caching
- Only changed layers are rebuilt
- Dependencies layer is cached separately from source

### Resource Limits
Add to docker-compose.yml if needed:
```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          memory: 1G
```

### Development Volumes
For faster development (add to docker-compose.yml):
```yaml
services:
  backend:
    volumes:
      - ./apps/backend/src:/app/src
      - ./apps/backend/dist:/app/dist
```

## Production Considerations

### Security
1. **Change JWT_SECRET** to a strong random value
2. Use **strong database passwords**
3. Use **real AWS S3** instead of MinIO
4. Enable **SSL/TLS** for all services
5. Use **secrets management** (Docker secrets, vault)
6. Run as **non-root user** (already configured)

### Environment
1. Set `NODE_ENV=production`
2. Set `DB_SYNCHRONIZE=false` (always use migrations)
3. Set `S3_FORCE_PATH_STYLE=false` for AWS S3
4. Configure proper `CORS_ORIGIN`
5. Adjust rate limiting for production load

### Monitoring
1. Add logging solution (e.g., ELK stack)
2. Add metrics (e.g., Prometheus + Grafana)
3. Configure alerts for health checks
4. Monitor resource usage

### Deployment
1. Use orchestration (Kubernetes, ECS, etc.)
2. Configure auto-scaling
3. Set up load balancing
4. Implement blue-green deployments
5. Configure backup strategies

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [NestJS Docker Guide](https://docs.nestjs.com/recipes/docker)
- [PostgreSQL Docker](https://hub.docker.com/_/postgres)
- [Redis Docker](https://hub.docker.com/_/redis)
- [MinIO Documentation](https://min.io/docs/)

## Next Steps

1. Configure CI/CD pipeline
2. Add E2E testing in Docker
3. Set up staging environment
4. Configure production deployment
5. Add monitoring and alerting
