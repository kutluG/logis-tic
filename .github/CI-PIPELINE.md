# CI/CD Pipeline Documentation

## Overview

This repository uses GitHub Actions for continuous integration and deployment. The CI pipeline ensures code quality, runs tests, builds the application, and creates Docker images for every pull request and push to the main branch.

## Workflow: CI

**File:** `.github/workflows/ci.yml`

### Triggers

The CI workflow runs on:
- **Pull Requests** to `main` branch
- **Pushes** to `main` branch

### Concurrency

The workflow uses concurrency control to cancel in-progress runs on the same branch when a new commit is pushed. This saves CI minutes and provides faster feedback.

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

## Jobs

The CI pipeline consists of 6 main jobs that run in a specific order to ensure efficient resource usage and fast feedback.

### Job 1: Install Dependencies

**Name:** `install`  
**Purpose:** Install and cache project dependencies  
**Duration:** ~2-3 minutes (first run), ~30 seconds (cached)

**Steps:**
1. Checkout code
2. Setup Node.js 20
3. Setup pnpm 8.15.0
4. Get pnpm store directory
5. Setup pnpm cache (restore if available)
6. Install dependencies with `--frozen-lockfile`
7. Cache workspace (node_modules)

**Key Features:**
- Uses `pnpm/action-setup@v4` for pnpm installation
- Caches pnpm store using `actions/cache@v4`
- Caches workspace node_modules for subsequent jobs
- Uses frozen lockfile to ensure reproducible builds

**Cache Keys:**
- pnpm store: `${{ runner.os }}-pnpm-store-${{ hashFiles('**/pnpm-lock.yaml') }}`
- workspace: `${{ runner.os }}-workspace-${{ github.sha }}`

### Job 2: Lint & Format Check

**Name:** `lint`  
**Depends on:** `install`  
**Purpose:** Check code quality and formatting  
**Duration:** ~1-2 minutes

**Steps:**
1. Checkout code
2. Setup Node.js and pnpm
3. Restore workspace cache
4. Run ESLint: `pnpm lint`
5. Check formatting: `pnpm format:check`

**Checks:**
- ESLint rules (TypeScript, JavaScript)
- Prettier formatting
- Import order and organization
- Unused variables and imports
- Code style consistency

**Failure Scenarios:**
- Linting errors (ESLint violations)
- Code not formatted with Prettier
- Import/export issues

### Job 3: Type Check

**Name:** `type-check`  
**Depends on:** `install`  
**Purpose:** Verify TypeScript type safety  
**Duration:** ~1-2 minutes

**Steps:**
1. Checkout code
2. Setup Node.js and pnpm
3. Restore workspace cache
4. Run type checking: `pnpm type-check`

**Checks:**
- TypeScript compilation without emitting files
- Type errors across all packages
- Interface and type consistency
- Import/export type issues

**Failure Scenarios:**
- Type errors in TypeScript code
- Missing type definitions
- Type incompatibilities

### Job 4: Test & Coverage

**Name:** `test`  
**Depends on:** `install`  
**Purpose:** Run tests and generate coverage reports  
**Duration:** ~2-4 minutes

**Steps:**
1. Checkout code
2. Setup Node.js and pnpm
3. Restore workspace cache
4. Run tests with coverage: `pnpm test:cov`
5. Upload coverage reports as artifact
6. Upload coverage to Codecov (optional, main branch only)

**Tests:**
- Unit tests (Vitest)
- Integration tests
- Health check tests
- Middleware tests
- Service tests

**Artifacts:**
- Coverage report (HTML, JSON, LCOV)
- Retention: 30 days
- Available for download from workflow run

**Coverage Upload:**
- Codecov integration (optional)
- Only on push to main branch
- Continues on error (doesn't fail workflow)

**Failure Scenarios:**
- Test failures
- Assertion errors
- Timeout errors

### Job 5: Build Backend

**Name:** `build`  
**Depends on:** `lint`, `type-check`, `test`  
**Purpose:** Build production-ready application  
**Duration:** ~1-2 minutes

**Steps:**
1. Checkout code
2. Setup Node.js and pnpm
3. Restore workspace cache
4. Build shared package: `pnpm --filter @logistic/shared build`
5. Build backend: `pnpm --filter @logistic/backend build`
6. Cache build artifacts

**Build Process:**
- Compiles TypeScript to JavaScript
- Generates source maps
- Optimizes for production
- Validates build output

**Artifacts Cached:**
- `apps/backend/dist/`
- `packages/shared/dist/`

**Failure Scenarios:**
- Build errors (TypeScript compilation)
- Missing dependencies
- Build configuration issues

### Job 6: Docker Build

**Name:** `docker`  
**Depends on:** `build`  
**Purpose:** Build and verify Docker image  
**Duration:** ~3-5 minutes (first run), ~1-2 minutes (cached)

**Steps:**
1. Checkout code
2. Setup Docker Buildx
3. Generate Docker metadata (tags and labels)
4. Build Docker image (no push)
5. Upload Docker image as artifact

**Docker Configuration:**
- Multi-stage build (builder + runner)
- Buildx for advanced features
- Layer caching using GitHub Actions cache
- Metadata for proper tagging

**Tags Generated:**
- `type=ref,event=branch` - Branch name (e.g., `main`)
- `type=ref,event=pr` - PR number (e.g., `pr-123`)
- `type=sha,prefix={{branch}}-` - Branch + SHA (e.g., `main-abc1234`)
- `type=sha` - Short SHA (e.g., `abc1234`)

**Example Tags:**
```
logistic-backend:main
logistic-backend:pr-42
logistic-backend:main-a1b2c3d
logistic-backend:a1b2c3d
```

**Cache Strategy:**
- Cache from: GitHub Actions cache
- Cache to: GitHub Actions cache (max mode)
- Significantly speeds up subsequent builds

**Artifacts:**
- Docker image tarball
- Retention: 7 days
- Size: ~200-300 MB

**Failure Scenarios:**
- Dockerfile errors
- Build context issues
- Layer build failures

### Job 7: CI Success (Summary)

**Name:** `ci-success`  
**Depends on:** All previous jobs  
**Purpose:** Aggregate results and provide summary  
**Condition:** Always runs

**Steps:**
1. Check results of all jobs
2. Print status of each job
3. Fail if any job failed
4. Success message if all passed

**Output Example:**
```
Lint: success
Type Check: success
Test: success
Build: success
Docker: success
✅ All CI jobs passed successfully!
```

## Workflow Visualization

```
┌─────────────────────────────────────────────────────────┐
│                    CI Workflow                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [install] Install Dependencies                         │
│      └─ Checkout + Setup + Cache + Install             │
│                                                         │
│  ┌───────────────┬───────────────┬──────────────┐      │
│  │               │               │              │      │
│  [lint]        [type-check]     [test]         │      │
│  ESLint +      TypeScript       Vitest +        │      │
│  Prettier      Compiler         Coverage        │      │
│  │               │               │              │      │
│  └───────────────┴───────────────┴──────────────┘      │
│                     │                                   │
│                  [build]                                │
│                  Compile TS → JS                        │
│                     │                                   │
│                  [docker]                               │
│                  Build Image                            │
│                     │                                   │
│                 [ci-success]                            │
│                  Summary                                │
└─────────────────────────────────────────────────────────┘
```

## Performance Optimizations

### 1. Parallel Job Execution

Jobs that don't depend on each other run in parallel:
- `lint`, `type-check`, and `test` all run simultaneously after `install`
- Reduces total workflow time by ~60%

### 2. Caching Strategy

**pnpm Store Cache:**
- Key: `${{ runner.os }}-pnpm-store-${{ hashFiles('**/pnpm-lock.yaml') }}`
- Invalidated when: `pnpm-lock.yaml` changes
- Saves: ~2-3 minutes per run

**Workspace Cache:**
- Key: `${{ runner.os }}-workspace-${{ github.sha }}`
- Shared across: All jobs in same workflow run
- Saves: ~1-2 minutes per job

**Docker Layer Cache:**
- Uses GitHub Actions cache backend
- Caches: All Docker layers
- Saves: ~2-3 minutes on subsequent builds

### 3. Concurrency Control

Cancels in-progress runs when new commits are pushed:
- Saves CI minutes
- Provides faster feedback
- Reduces queue time

### 4. Fail Fast

Jobs fail quickly on first error:
- Saves CI minutes
- Provides rapid feedback
- Doesn't wait for unrelated jobs

## CI Status Badges

Add these badges to your README.md:

```markdown
[![CI](https://github.com/yourusername/logistic/actions/workflows/ci.yml/badge.svg)](https://github.com/yourusername/logistic/actions/workflows/ci.yml)
[![Coverage](https://codecov.io/gh/yourusername/logistic/branch/main/graph/badge.svg)](https://codecov.io/gh/yourusername/logistic)
```

## Local Testing

### Run CI Commands Locally

Test the same commands that CI runs:

```bash
# Install dependencies
pnpm install --frozen-lockfile

# Lint
pnpm lint

# Format check
pnpm format:check

# Type check
pnpm type-check

# Run tests with coverage
pnpm test:cov

# Build
pnpm --filter @logistic/shared build
pnpm --filter @logistic/backend build

# Docker build
docker build -f apps/backend/Dockerfile -t logistic-backend:local .
```

### Act - Run GitHub Actions Locally

Install [act](https://github.com/nektos/act) to run workflows locally:

```bash
# Install act
# Windows (Chocolatey)
choco install act-cli

# macOS (Homebrew)
brew install act

# Run CI workflow
act pull_request

# Run specific job
act pull_request -j test

# List available workflows
act -l
```

## Troubleshooting

### Common Issues

#### 1. Cache Miss Error

**Error:** `Error: Cache not found for key: ...`

**Solution:**
- Ensure `install` job completed successfully
- Check cache key matches between jobs
- Verify workspace cache was created

#### 2. pnpm Installation Failed

**Error:** `pnpm: command not found`

**Solution:**
- Verify `pnpm/action-setup@v4` step completed
- Check pnpm version matches `package.json`
- Ensure Node.js is set up before pnpm

#### 3. Docker Build Failed

**Error:** `failed to solve: ... not found`

**Solution:**
- Check Dockerfile path is correct
- Verify build context is repository root
- Ensure all files referenced in Dockerfile exist

#### 4. Test Failures

**Error:** `FAIL apps/backend/...`

**Solution:**
- Run tests locally first
- Check test dependencies are installed
- Verify environment variables if needed
- Review test logs in workflow run

#### 5. Out of Disk Space

**Error:** `no space left on device`

**Solution:**
- Clean up Docker images: Add cleanup step
- Reduce artifact retention
- Use smaller Docker base images

### Debugging Workflow

Enable debug logging:

1. Set repository secret: `ACTIONS_STEP_DEBUG = true`
2. Set repository secret: `ACTIONS_RUNNER_DEBUG = true`
3. Re-run workflow

Or add to workflow:

```yaml
env:
  ACTIONS_STEP_DEBUG: true
  ACTIONS_RUNNER_DEBUG: true
```

## Best Practices

### 1. Keep Workflows Fast

- Use caching extensively
- Run jobs in parallel when possible
- Fail fast on errors
- Use concurrency control

### 2. Version Pinning

- Pin action versions to specific tags (e.g., `@v4`)
- Don't use `@latest` or floating versions
- Update regularly but deliberately

### 3. Security

- Use `actions/checkout@v4` with minimal permissions
- Don't commit secrets to workflow files
- Use repository secrets for sensitive data
- Review third-party actions before using

### 4. Maintenance

- Update actions regularly
- Monitor workflow performance
- Review and optimize slow steps
- Clean up old artifacts

## Cost Optimization

### GitHub Actions Minutes

**Free tier limits:**
- Public repos: Unlimited
- Private repos: 2,000 minutes/month (Free plan)

**Tips to save minutes:**
1. Use concurrency control (cancel old runs)
2. Enable caching (reduces run time by 60-70%)
3. Run only on relevant files (path filters)
4. Optimize Docker builds (layer caching)

### Storage

**Artifact storage limits:**
- Public repos: Unlimited
- Private repos: 500 MB (Free plan)

**Tips to save storage:**
1. Reduce artifact retention (7-30 days)
2. Compress artifacts before upload
3. Delete old artifacts regularly
4. Don't upload unnecessary files

## Monitoring

### Key Metrics

Monitor these metrics in GitHub Actions:
- **Workflow duration** - Total time from start to finish
- **Job duration** - Time per job
- **Success rate** - Percentage of successful runs
- **Cache hit rate** - How often caches are used
- **Queue time** - Time waiting for runner

### Setting Up Alerts

Configure GitHub notifications:
1. Go to repository Settings → Notifications
2. Enable "Actions" notifications
3. Choose: Email, Slack, or webhook
4. Set conditions: All failures, or only main branch

## Migration from Other CI Systems

### From Travis CI

Replace `.travis.yml`:
```yaml
# Before (Travis)
language: node_js
node_js: 20
cache: pnpm

# After (GitHub Actions)
# See .github/workflows/ci.yml
```

### From CircleCI

Replace `.circleci/config.yml`:
```yaml
# Before (CircleCI)
version: 2.1
executors:
  node: node:20

# After (GitHub Actions)
# See .github/workflows/ci.yml
```

## Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [pnpm/action-setup](https://github.com/pnpm/action-setup)
- [Docker Build Push Action](https://github.com/docker/build-push-action)
- [Codecov Action](https://github.com/codecov/codecov-action)
- [act - Run Actions Locally](https://github.com/nektos/act)

---

**Last Updated:** 2025-01-10  
**Workflow Version:** 1.0.0  
**Status:** ✅ Production Ready
