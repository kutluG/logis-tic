# CI/CD Quick Reference

## 🚀 Quick Start

```bash
# Run all CI checks locally
pnpm install --frozen-lockfile
pnpm lint && pnpm format:check && pnpm type-check && pnpm test:cov

# Build everything
pnpm --filter @logistic/shared build
pnpm --filter @logistic/backend build

# Test Docker build
docker build -f apps/backend/Dockerfile -t logistic-backend:test .
```

## 📋 CI Jobs Overview

| Job | Command | Duration | Purpose |
|-----|---------|----------|---------|
| **install** | `pnpm install --frozen-lockfile` | ~30s | Install dependencies |
| **lint** | `pnpm lint && pnpm format:check` | ~1-2m | Code quality |
| **type-check** | `pnpm type-check` | ~1-2m | TypeScript validation |
| **test** | `pnpm test:cov` | ~2-4m | Tests + coverage |
| **build** | `pnpm build` | ~1-2m | Production build |
| **docker** | `docker build` | ~1-2m | Container image |

**Total Duration:** ~5-8 minutes (with caching)

## 🔍 Check CI Status

### View Workflow Runs
```
https://github.com/yourusername/logistic/actions
```

### PR Status
- ✅ All checks passed → Ready to merge
- ❌ Checks failed → Review logs and fix
- 🟡 Running → Wait for completion

### Download Artifacts
1. Go to workflow run
2. Scroll to "Artifacts" section
3. Download: `coverage-report` or `docker-image`

## 🛠️ Common Commands

### Lint & Format
```bash
# Check linting
pnpm lint

# Fix linting issues
pnpm lint --fix

# Check formatting
pnpm format:check

# Fix formatting
pnpm format
```

### Type Checking
```bash
# Check all types
pnpm type-check

# Check specific package
pnpm --filter @logistic/backend type-check

# Watch mode
pnpm --filter @logistic/backend tsc --watch --noEmit
```

### Testing
```bash
# Run all tests
pnpm test

# Run with coverage
pnpm test:cov

# Run in watch mode
pnpm test:watch

# Run tests in UI mode
pnpm test:ui

# Run specific test file
pnpm test src/health/health.controller.spec.ts
```

### Building
```bash
# Build all packages
pnpm build

# Build specific package
pnpm --filter @logistic/backend build

# Clean build artifacts
rm -rf apps/backend/dist packages/shared/dist

# Clean + rebuild
pnpm clean && pnpm build
```

### Docker
```bash
# Build image
docker build -f apps/backend/Dockerfile -t logistic-backend:local .

# Build with cache
docker build --cache-from logistic-backend:latest -f apps/backend/Dockerfile -t logistic-backend:local .

# Run container
docker run -p 3000:3000 --env-file .env logistic-backend:local

# Test container
curl http://localhost:3000/health

# View logs
docker logs <container-id>

# Clean up
docker system prune -af
```

## 🚨 Fixing Failed Checks

### Lint Failed
```bash
# Auto-fix linting issues
pnpm lint --fix

# Auto-fix formatting
pnpm format

# Commit fixes
git add .
git commit -m "fix: resolve linting issues"
```

### Type Check Failed
```bash
# Check types locally
pnpm type-check

# Fix type errors in code
# Then commit fixes
git add .
git commit -m "fix: resolve type errors"
```

### Tests Failed
```bash
# Run tests locally
pnpm test:cov

# Debug specific test
pnpm test src/path/to/test.spec.ts

# Fix tests, then commit
git add .
git commit -m "fix: resolve test failures"
```

### Build Failed
```bash
# Clean and rebuild
rm -rf node_modules dist
pnpm install --frozen-lockfile
pnpm build

# If still fails, check for:
# - Missing dependencies
# - TypeScript errors
# - Build configuration issues
```

### Docker Failed
```bash
# Test locally
docker build -f apps/backend/Dockerfile -t test .

# Check Dockerfile syntax
docker build --no-cache -f apps/backend/Dockerfile .

# Common fixes:
# - Ensure all files exist
# - Check COPY paths
# - Verify base image versions
```

## 🔄 Cache Management

### Clear GitHub Actions Cache
```bash
# Using GitHub CLI
gh cache list
gh cache delete <cache-id>

# Or manually in GitHub UI:
# Settings → Actions → Caches → Delete
```

### Clear Local Cache
```bash
# Clear pnpm cache
pnpm store prune

# Clear node_modules
rm -rf node_modules apps/*/node_modules packages/*/node_modules

# Clear build artifacts
rm -rf apps/*/dist packages/*/dist

# Clear Docker cache
docker builder prune -af
```

## 📊 Coverage Reports

### View Coverage Locally
```bash
# Generate coverage
pnpm test:cov

# Open HTML report
# Windows
start apps/backend/coverage/index.html

# macOS
open apps/backend/coverage/index.html

# Linux
xdg-open apps/backend/coverage/index.html
```

### Coverage Thresholds
```json
{
  "lines": 80,
  "functions": 80,
  "branches": 80,
  "statements": 80
}
```

### Download Coverage from CI
1. Go to workflow run
2. Download `coverage-report` artifact
3. Extract and open `index.html`

## 🐛 Debugging

### Enable Debug Logs
```bash
# Set in repository secrets:
ACTIONS_STEP_DEBUG = true
ACTIONS_RUNNER_DEBUG = true

# Or add to workflow:
env:
  ACTIONS_STEP_DEBUG: true
```

### Run Workflow Locally with Act
```bash
# Install act
choco install act-cli  # Windows
brew install act       # macOS

# Run CI workflow
act pull_request

# Run specific job
act pull_request -j test

# Dry run
act pull_request -n
```

### Check Logs
```bash
# View workflow logs in GitHub:
# Actions → Select run → Select job → View logs

# Download logs:
gh run view <run-id> --log

# View specific job:
gh run view <run-id> --job <job-id> --log
```

## ⚡ Performance Tips

### Speed Up Local Development
```bash
# Use turbo cache
pnpm turbo run build --cache-dir=.turbo

# Skip tests when building
pnpm build --ignore-scripts

# Use --filter for specific package
pnpm --filter @logistic/backend test
```

### Speed Up CI
1. ✅ Caching enabled (pnpm, workspace, Docker)
2. ✅ Parallel jobs (lint, type-check, test)
3. ✅ Concurrency control (cancel old runs)
4. ✅ Fail fast on errors

### Reduce CI Minutes
```bash
# Skip CI for docs changes
git commit -m "docs: update README [skip ci]"

# Or use path filters in workflow:
# paths-ignore:
#   - '**.md'
#   - 'docs/**'
```

## 🔐 Security

### Secrets Management
```bash
# Add secret in GitHub:
# Settings → Secrets and variables → Actions → New repository secret

# Use in workflow:
${{ secrets.SECRET_NAME }}

# Never commit secrets!
```

### Vulnerability Scanning
```bash
# Check for vulnerabilities
pnpm audit

# Fix vulnerabilities
pnpm audit --fix

# Check for outdated packages
pnpm outdated
```

## 📦 Artifacts

### Available Artifacts

| Artifact | Size | Retention | Purpose |
|----------|------|-----------|---------|
| `coverage-report` | ~2-5 MB | 30 days | Test coverage HTML/JSON |
| `docker-image` | ~200-300 MB | 7 days | Docker image tarball |

### Download Artifacts
```bash
# Using GitHub CLI
gh run download <run-id>

# Or manually in GitHub UI:
# Workflow run → Artifacts section → Download
```

### Load Docker Image
```bash
# Download docker-image artifact
# Extract and load
docker load < docker-image.tar

# List loaded images
docker images | grep logistic
```

## 🔗 Useful Links

- **Workflow File:** `.github/workflows/ci.yml`
- **Documentation:** `.github/CI-PIPELINE.md`
- **Actions Dashboard:** `https://github.com/yourusername/logistic/actions`
- **Codecov:** `https://codecov.io/gh/yourusername/logistic`

## 📞 Getting Help

### Check Workflow Status
```bash
# List recent runs
gh run list --workflow=ci.yml

# View specific run
gh run view <run-id>

# Re-run failed jobs
gh run rerun <run-id> --failed
```

### Common Issues

1. **Cache not found** → Re-run workflow
2. **pnpm install failed** → Check `pnpm-lock.yaml`
3. **Docker build failed** → Check Dockerfile path
4. **Test timeout** → Increase timeout in test config
5. **Out of disk space** → Clean up old artifacts

---

**Need more details?** See [CI-PIPELINE.md](./CI-PIPELINE.md)
