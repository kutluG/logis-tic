# Quick Setup Guide - Docker Local Development

## Prerequisites Check

Before starting, ensure you have:
- ✅ Docker Desktop installed and running
- ✅ Git installed
- ✅ Make installed (optional, for convenience)

## Step-by-Step Setup

### 1. Start Docker Desktop
- Open Docker Desktop application
- Wait for Docker engine to start (icon should turn green)
- Verify Docker is running:
  ```bash
  docker --version
  docker compose version
  ```

### 2. Clone and Setup Environment
```bash
cd c:\Users\kutlu\OneDrive\Desktop\logistic

# Copy environment file
Copy-Item .env.example .env

# Edit .env if needed (defaults work for local dev)
```

### 3. Build Services
```bash
# Build all services
docker compose build

# OR build backend only
docker compose build backend
```

### 4. Start All Services
```bash
# Start in detached mode
docker compose up -d

# OR start with logs visible
docker compose up
```

### 5. Wait for Services
```bash
# Check service status (wait for all to be "healthy")
docker compose ps

# Expected output:
# NAME                  STATUS
# logistic-backend      Up (healthy)
# logistic-postgres     Up (healthy)
# logistic-redis        Up (healthy)
# logistic-minio        Up (healthy)
```

### 6. Create MinIO Bucket
```bash
# Using docker compose exec
docker compose exec minio mc alias set local http://localhost:9000 minioadmin minioadmin
docker compose exec minio mc mb local/logistic-documents --ignore-existing
docker compose exec minio mc anonymous set download local/logistic-documents

# OR if you have Make
make create-bucket
```

### 7. Run Database Migrations
```bash
# Using docker compose exec
docker compose exec backend pnpm db:migrate

# OR if you have Make
make migrate
```

### 8. Seed Database (Optional)
```bash
# Using docker compose exec
docker compose exec backend pnpm db:seed

# OR if you have Make
make seed
```

### 9. Verify Everything Works
```bash
# Check backend health
curl http://localhost:3000/health
# Expected: {"status":"ok"}

# Check all services
docker compose ps

# View backend logs
docker compose logs backend
```

## Access Points

Once everything is running:

| Service | URL | Credentials |
|---------|-----|-------------|
| **Backend API** | http://localhost:3000 | - |
| **API Health** | http://localhost:3000/health | - |
| **MinIO Console** | http://localhost:9001 | minioadmin / minioadmin |
| **PostgreSQL** | localhost:5432 | postgres / postgres |
| **Redis** | localhost:6379 | (no auth) |

## Common Commands

### Service Management
```bash
# Start all services
docker compose up -d

# Stop all services
docker compose down

# Restart all services
docker compose restart

# View status
docker compose ps

# View logs (all services)
docker compose logs -f

# View logs (backend only)
docker compose logs -f backend
```

### Database Operations
```bash
# Run migrations
docker compose exec backend pnpm db:migrate

# Seed database
docker compose exec backend pnpm db:seed

# Open database shell
docker compose exec postgres psql -U postgres -d logistic_db
```

### Development
```bash
# Open backend shell
docker compose exec backend sh

# Run tests
docker compose exec backend pnpm test

# Run tests with coverage
docker compose exec backend pnpm test:cov

# Open Redis CLI
docker compose exec redis redis-cli
```

### Cleanup
```bash
# Stop and remove containers
docker compose down

# Remove containers and volumes (DELETES DATA!)
docker compose down -v

# Remove everything and clean up
docker compose down -v
docker system prune -f
```

## Troubleshooting

### Docker Desktop Not Running
**Error:** `error during connect: ... The system cannot find the file specified`

**Solution:**
1. Open Docker Desktop application
2. Wait for it to fully start
3. Check system tray for Docker icon
4. Try command again

### Services Not Healthy
```bash
# Check which service is failing
docker compose ps

# View logs for specific service
docker compose logs postgres
docker compose logs redis
docker compose logs minio
docker compose logs backend

# Restart specific service
docker compose restart backend
```

### Backend Won't Start
```bash
# Check backend logs
docker compose logs backend

# Common issues:
# 1. Database not ready - wait longer or check postgres health
# 2. Missing environment variables - check .env file
# 3. Port already in use - stop other services on port 3000

# Rebuild and restart
docker compose build backend
docker compose up -d backend
```

### Database Connection Failed
```bash
# Verify PostgreSQL is healthy
docker compose ps postgres

# Try connecting directly
docker compose exec postgres psql -U postgres -d logistic_db

# Check backend logs for connection errors
docker compose logs backend | grep -i "database\|postgres\|typeorm"
```

### MinIO Bucket Issues
```bash
# List buckets
docker compose exec minio mc ls local/

# Recreate bucket
docker compose exec minio mc rb --force local/logistic-documents
docker compose exec minio mc mb local/logistic-documents
docker compose exec minio mc anonymous set download local/logistic-documents

# Check MinIO console: http://localhost:9001
```

### Port Already in Use
```bash
# Windows - Find process using port 3000
netstat -ano | findstr :3000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F

# OR change port in .env
# PORT=3001
```

### Clean Start
If everything is broken:
```bash
# Nuclear option - remove everything
docker compose down -v
docker system prune -af --volumes

# Rebuild from scratch
docker compose build
docker compose up -d

# Run setup steps again
docker compose exec minio mc alias set local http://localhost:9000 minioadmin minioadmin
docker compose exec minio mc mb local/logistic-documents --ignore-existing
docker compose exec backend pnpm db:migrate
```

## Using Make Commands (Optional)

If you have Make installed, you can use these shortcuts:

```bash
make help          # Show all available commands
make up            # Start services
make down          # Stop services
make logs          # View all logs
make logs-backend  # View backend logs
make migrate       # Run migrations
make seed          # Seed database
make shell-backend # Open backend shell
make shell-db      # Open database shell
make test-backend  # Run tests
make create-bucket # Create MinIO bucket
make clean         # Remove everything
```

## Development Workflow

### Making Code Changes
1. Make changes to code in `apps/backend/src/`
2. Rebuild backend:
   ```bash
   docker compose build backend
   docker compose up -d backend
   ```
3. View logs to verify:
   ```bash
   docker compose logs -f backend
   ```

### Creating Migrations
1. Generate migration:
   ```bash
   docker compose exec backend pnpm migration:create -- apps/backend/src/database/migrations/YourMigration
   ```
2. Edit the migration file
3. Run migrations:
   ```bash
   docker compose exec backend pnpm db:migrate
   ```

### Running Tests
```bash
# All tests
docker compose exec backend pnpm test

# Watch mode
docker compose exec backend pnpm test:watch

# Coverage
docker compose exec backend pnpm test:cov
```

## Next Steps

Once your local stack is running:

1. ✅ Test API endpoints: `curl http://localhost:3000/health`
2. ✅ Explore MinIO console: http://localhost:9001
3. ✅ Check backend logs: `docker compose logs -f backend`
4. ✅ Run test suite: `docker compose exec backend pnpm test`
5. ✅ Create your first migration
6. ✅ Start building features!

## Need Help?

- Check logs: `docker compose logs -f`
- Check service status: `docker compose ps`
- Read full docs: `apps/backend/DOCKER.md`
- Check backend README: `apps/backend/README.md`

Happy coding! 🚀
