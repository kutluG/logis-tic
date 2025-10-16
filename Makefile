.PHONY: help up down restart logs ps build clean migrate seed shell-backend shell-db redis-cli test-backend

# Default target
help:
	@echo "Available commands:"
	@echo "  make up              - Start all services"
	@echo "  make down            - Stop all services"
	@echo "  make restart         - Restart all services"
	@echo "  make logs            - View logs from all services"
	@echo "  make logs-backend    - View backend logs"
	@echo "  make logs-postgres   - View PostgreSQL logs"
	@echo "  make logs-redis      - View Redis logs"
	@echo "  make logs-minio      - View MinIO logs"
	@echo "  make ps              - List running containers"
	@echo "  make build           - Build all services"
	@echo "  make build-backend   - Build backend service only"
	@echo "  make clean           - Remove all containers and volumes"
	@echo "  make migrate         - Run database migrations"
	@echo "  make seed            - Seed database with initial data"
	@echo "  make shell-backend   - Open shell in backend container"
	@echo "  make shell-db        - Open psql shell in database"
	@echo "  make redis-cli       - Open redis-cli"
	@echo "  make test-backend    - Run backend tests"
	@echo "  make create-bucket   - Create MinIO bucket"

# Start all services
up:
	docker compose up -d

# Stop all services
down:
	docker compose down

# Restart all services
restart:
	docker compose restart

# View logs
logs:
	docker compose logs -f

logs-backend:
	docker compose logs -f backend

logs-postgres:
	docker compose logs -f postgres

logs-redis:
	docker compose logs -f redis

logs-minio:
	docker compose logs -f minio

# List containers
ps:
	docker compose ps

# Build services
build:
	docker compose build

build-backend:
	docker compose build backend

# Clean up
clean:
	docker compose down -v
	docker system prune -f

# Database operations
migrate:
	docker compose exec backend pnpm db:migrate

seed:
	docker compose exec backend pnpm db:seed

# Shell access
shell-backend:
	docker compose exec backend sh

shell-db:
	docker compose exec postgres psql -U postgres -d logistic_db

redis-cli:
	docker compose exec redis redis-cli

# Testing
test-backend:
	docker compose exec backend pnpm test

# MinIO setup
create-bucket:
	docker compose exec minio mc alias set local http://localhost:9000 minioadmin minioadmin
	docker compose exec minio mc mb local/logistic-documents --ignore-existing
	docker compose exec minio mc anonymous set download local/logistic-documents
