# OpenAPI & Contract Testing - Verification Guide

This guide helps you verify the OpenAPI specification generation and contract testing setup.

## ✅ Quick Verification Checklist

### 1. Install Dependencies

First, install the new dependencies (supertest):

```bash
cd apps/backend
pnpm install
```

### 2. Verify OpenAPI Spec Generation

Build the backend to trigger the OpenAPI export:

```bash
# From workspace root
pnpm --filter @logistic/backend build

# Or from apps/backend
pnpm build
```

**Expected outcome:**
- Console output: `✅ OpenAPI spec generated successfully!`
- File created: `apps/backend/openapi/openapi.json`
- File contains OpenAPI 3.0 spec with 14 API tags

**Verify the generated spec:**
```bash
# Check file exists and has content
cat apps/backend/openapi/openapi.json | head -20
```

### 3. Test Swagger Endpoints

Start the development server:

```bash
# From workspace root
pnpm dev

# Or from apps/backend
pnpm start:dev
```

**Test the endpoints:**

```bash
# 1. Swagger UI (Browser)
# Open: http://localhost:3000/docs

# 2. OpenAPI JSON endpoint
curl http://localhost:3000/docs-json | jq '.openapi'
# Expected: "3.0.0"

# 3. OpenAPI YAML endpoint
curl http://localhost:3000/docs-yaml | head -5
# Expected: YAML format starting with "openapi: 3.0.0"

# 4. Health endpoint (used in contract tests)
curl http://localhost:3000/health | jq '.'
# Expected: {"status":"ok","info":{...},"details":{...}}
```

### 4. Run Contract Tests

Execute the contract test suite:

```bash
# From workspace root
pnpm --filter @logistic/backend test:contract

# Or from apps/backend
pnpm test:contract
```

**Expected outcome:**
```
✓ tests/contract/health.contract.test.ts (8)
  ✓ Health Check Contract (5)
    ✓ should return 200 OK
    ✓ should match the health response schema
    ✓ should include a valid status field
    ✓ should return proper content type
    ✓ should include database health status when ok
  ✓ Response Time Contract (1)
    ✓ should respond within 1000ms
  ✓ Security Headers Contract (2)
    ✓ should include security headers
    ✓ should not expose x-powered-by header

Test Files  1 passed (1)
     Tests  8 passed (8)
```

### 5. Test API Collections

#### Thunder Client (VS Code)

1. Install Thunder Client extension (if not installed)
2. Import collection: `apps/backend/openapi/thunder-client-collection.json`
3. Set environment variable: `baseUrl = http://localhost:3000`
4. Run requests in Health & System folder
5. All tests should pass (green checkmarks)

#### Postman

1. Open Postman
2. Import collection: `apps/backend/openapi/postman-collection.json`
3. Create environment with: `baseUrl = http://localhost:3000`
4. Run "Health Check" request
5. Run "Get OpenAPI JSON" request
6. All tests should pass

### 6. Verify CI Workflow

Check the updated CI workflow:

```bash
cat .github/workflows/ci.yml | grep -A 20 "contract-test"
```

**Expected:**
- New job: `contract-test` (Job 5)
- Runs: `pnpm --filter @logistic/backend test:contract`
- Uploads test results artifact
- Build job now depends on: `[lint, type-check, test, contract-test]`

**Push to GitHub to trigger CI:**

```bash
git add .
git commit -m "feat: add OpenAPI spec generation and contract testing"
git push origin your-branch-name
```

Watch GitHub Actions run all 7 jobs (8 including summary).

## 📊 What Was Created

### OpenAPI/Swagger Files

1. **`src/docs/swagger.ts`** - Centralized Swagger configuration
   - `setupSwagger(app)` - Configures Swagger UI and JSON/YAML endpoints
   - `exportOpenApiSpec(app, path)` - Exports spec to file

2. **`scripts/export-openapi.ts`** - OpenAPI export script
   - Runs on postbuild
   - Generates `openapi/openapi.json`

3. **API Collections:**
   - `openapi/thunder-client-collection.json` - 5 requests with tests
   - `openapi/postman-collection.json` - 7 requests with test scripts

### Contract Testing Files

1. **`tests/contract/health.contract.test.ts`** - Contract test for /health
   - 8 tests covering schema, headers, performance
   - Zod schema validation

2. **`vitest.contract.config.mts`** - Separate contract test config
   - Isolated from unit tests
   - Coverage configured

3. **`tests/contract/setup.ts`** - Global test setup
   - Loads .env.test
   - Sets NODE_ENV

4. **`tests/contract/README.md`** - Contract testing documentation
   - Writing guide
   - Best practices
   - Troubleshooting

### Configuration Updates

1. **`package.json`** - New scripts and dependencies
   - Scripts: `postbuild`, `generate:openapi`, `test:contract`
   - DevDeps: `supertest`, `@types/supertest`

2. **`.github/workflows/ci.yml`** - CI workflow update
   - Job 5: Contract Tests
   - Build depends on contract tests passing

## 🎯 Key Features

### OpenAPI Specification

- **Swagger UI:** http://localhost:3000/docs
- **JSON endpoint:** http://localhost:3000/docs-json
- **YAML endpoint:** http://localhost:3000/docs-yaml
- **Exported file:** `openapi/openapi.json` (generated on build)
- **Security:** Bearer JWT authentication scheme
- **Tags:** 14 API tags (health, auth, users, companies, shipments, etc.)
- **Servers:** localhost, staging, production

### Contract Testing

- **Framework:** Vitest + Supertest + Zod
- **Purpose:** Validate API schemas, headers, performance
- **Scope:** Public API endpoints only
- **Coverage:** Schema validation, security headers, response times
- **CI Integration:** Runs on every push/PR
- **Isolation:** Separate config from unit tests

## 🔍 Troubleshooting

### OpenAPI spec not generated

**Problem:** No `openapi/openapi.json` file after build

**Solutions:**
1. Check build output for errors
2. Verify `postbuild` script in package.json
3. Run manually: `pnpm generate:openapi`
4. Check directory exists: `mkdir -p openapi`

### Contract tests failing

**Problem:** Tests fail with "Cannot find module 'supertest'"

**Solution:**
```bash
cd apps/backend
pnpm install
```

**Problem:** Tests fail with database connection error

**Solution:**
1. Check `.env.test` file exists
2. Verify database connection string
3. Ensure test database is running

**Problem:** Schema validation fails

**Solution:**
1. Check response format matches Zod schema
2. Update schema in test file if API changed
3. Verify /health endpoint returns expected structure

### /docs-json returns 404

**Problem:** JSON endpoint not accessible

**Solution:**
1. Verify Swagger is enabled in config
2. Check `setupSwagger()` is called in `main.ts`
3. Ensure server is running: `pnpm start:dev`
4. Check URL: http://localhost:3000/docs-json (not /docs/json)

## 📚 Additional Resources

- [Swagger/OpenAPI Documentation](https://docs.nestjs.com/openapi/introduction)
- [Contract Testing Guide](./tests/contract/README.md)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Zod Schema Validation](https://zod.dev/)

## ✨ Next Steps

1. **Add more contract tests:** Create tests for other endpoints
2. **Extend schemas:** Add Zod schemas for all API responses
3. **API versioning:** Add version to OpenAPI spec
4. **Security testing:** Add contract tests for auth flows
5. **Performance baseline:** Set response time budgets per endpoint
