# 🚀 Quick Reference - Docker Stack

## Start Stack (First Time)
```bash
Copy-Item .env.example .env
docker compose up -d
make create-bucket
make migrate
curl http://localhost:3000/health
```

## Daily Commands
| Task | Command |
|------|---------|
| Start services | `docker compose up -d` or `make up` |
| Stop services | `docker compose down` or `make down` |
| View all logs | `docker compose logs -f` or `make logs` |
| View backend logs | `make logs-backend` |
| Check status | `docker compose ps` or `make ps` |

## Database
| Task | Command |
|------|---------|
| Run migrations | `make migrate` |
| Seed database | `make seed` |
| Database shell | `make shell-db` |
| Create migration | `docker compose exec backend pnpm migration:create -- apps/backend/src/database/migrations/Name` |

## Development
| Task | Command |
|------|---------|
| Backend shell | `make shell-backend` |
| Run tests | `make test-backend` |
| Rebuild backend | `docker compose build backend` |
| Restart backend | `docker compose restart backend` |

## Storage
| Task | Command |
|------|---------|
| Create bucket | `make create-bucket` |
| MinIO Console | http://localhost:9001 (minioadmin/minioadmin) |

## Troubleshooting
| Issue | Solution |
|-------|----------|
| Services not starting | `docker compose ps` → check logs for failed service |
| Port already in use | `netstat -ano \| findstr :3000` → kill process |
| Database connection failed | `make shell-db` → verify PostgreSQL is running |
| Clean everything | `make clean` → removes all containers and volumes |

## Access Points
- **Backend:** http://localhost:3000
- **Health:** http://localhost:3000/health
- **MinIO Console:** http://localhost:9001
- **PostgreSQL:** localhost:5432
- **Redis:** localhost:6379

## File Locations
- Environment: `.env`
- Docker Compose: `docker-compose.yml`
- Backend Dockerfile: `apps/backend/Dockerfile`
- Migrations: `apps/backend/src/database/migrations/`

## Documentation
- Quick Setup: `DOCKER-QUICKSTART.md`
- Full Docker Guide: `apps/backend/DOCKER.md`
- Redis/Jobs: `apps/backend/REDIS-JOBS.md`
- Storage: `apps/backend/STORAGE.md`
- Complete Summary: `apps/backend/COMPLETE-SETUP-SUMMARY.md`

## Emergency Reset
```bash
docker compose down -v
docker system prune -af --volumes
docker compose build
docker compose up -d
make create-bucket
make migrate
```

---
**Tip:** Run `make help` to see all available commands!
