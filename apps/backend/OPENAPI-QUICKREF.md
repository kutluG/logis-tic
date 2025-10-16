# OpenAPI & Contract Testing - Quick Reference

## 🚀 Quick Start (4 Commands)

```bash
# 1. Install dependencies
cd apps/backend && pnpm install

# 2. Generate OpenAPI spec
pnpm build

# 3. Run contract tests
pnpm test:contract

# 4. Start server and test endpoints
pnpm start:dev
```

## 📍 Endpoints

| Endpoint | Description | Output |
|----------|-------------|--------|
| `/docs` | Swagger UI (interactive) | HTML |
| `/docs-json` | OpenAPI spec (JSON) | JSON |
| `/docs-yaml` | OpenAPI spec (YAML) | YAML |
| `/health` | Health check | JSON |

## 🧪 Testing Commands

```bash
# Contract tests (isolated)
pnpm test:contract

# Contract tests with coverage
pnpm test:contract -- --coverage

# Contract tests in watch mode
pnpm test:contract -- --watch

# All tests (unit + contract)
pnpm test && pnpm test:contract
```

## 📝 Scripts Added

```json
{
  "postbuild": "pnpm generate:openapi",
  "generate:openapi": "ts-node scripts/export-openapi.ts",
  "test:contract": "vitest run --config vitest.contract.config.mts"
}
```

## 🔍 Verification Checklist

- [ ] `pnpm install` (install supertest)
- [ ] `pnpm build` (generates openapi/openapi.json)
- [ ] `pnpm test:contract` (8 tests pass)
- [ ] `curl http://localhost:3000/docs-json` (returns spec)
- [ ] Import API collections (Thunder Client or Postman)
- [ ] Push to GitHub (CI runs contract tests)

## 📂 Files Created

### OpenAPI Configuration
- `src/docs/swagger.ts` - Swagger module
- `scripts/export-openapi.ts` - Export script
- `openapi/openapi.json` - Generated spec (after build)

### API Collections
- `openapi/thunder-client-collection.json` - Thunder Client
- `openapi/postman-collection.json` - Postman

### Contract Tests
- `tests/contract/health.contract.test.ts` - Health endpoint test
- `tests/contract/setup.ts` - Global setup
- `tests/contract/README.md` - Documentation
- `vitest.contract.config.mts` - Config

### Documentation
- `OPENAPI-VERIFICATION.md` - Verification guide
- `OPENAPI-SUMMARY.md` - Implementation summary
- `OPENAPI-QUICKREF.md` - This file

## 🎯 Test Structure

```
tests/contract/
├── setup.ts                          # Global setup
├── health.contract.test.ts           # Health endpoint (8 tests)
├── README.md                         # Documentation
└── [future tests...]
    ├── auth.contract.test.ts         # Auth endpoints
    ├── shipments.contract.test.ts    # Shipments endpoints
    └── schemas/                      # Shared Zod schemas
        ├── common.schemas.ts
        ├── auth.schemas.ts
        └── shipments.schemas.ts
```

## 🔐 Security Features

### OpenAPI
- ✅ Bearer JWT authentication documented
- ✅ Security schemes configured
- ✅ Protected endpoints marked

### Contract Tests
- ✅ Security header validation (x-content-type-options)
- ✅ No x-powered-by header exposed
- ✅ Proper content type headers

## 📊 Contract Test Metrics

| Metric | Value |
|--------|-------|
| Total Tests | 8 |
| Test Categories | 3 (Health, Performance, Security) |
| Execution Time | <5 seconds |
| Coverage | /health endpoint |
| Schema Validation | Zod |

## 🛠️ CI/CD Integration

### GitHub Actions Job (Job 5)
```yaml
contract-test:
  name: Contract Tests
  runs-on: ubuntu-latest
  needs: install
  steps:
    - Checkout code
    - Setup Node.js 20
    - Restore cache
    - Run: pnpm test:contract
    - Upload test results
```

### Workflow Order
```
1. install
2. lint          (depends: install)
3. type-check    (depends: install)
4. test          (depends: install)
5. contract-test (depends: install)    ← NEW
6. build         (depends: lint, type-check, test, contract-test)
7. docker        (depends: build)
8. ci-success    (depends: all)
```

## 🐛 Quick Troubleshooting

### Tests fail: "Cannot find module 'supertest'"
```bash
cd apps/backend && pnpm install
```

### OpenAPI not generated
```bash
pnpm generate:openapi
# Or manually check:
ls -lh openapi/openapi.json
```

### /docs-json returns 404
```bash
# Check server is running:
curl http://localhost:3000/health
# Verify Swagger enabled in .env:
SWAGGER_ENABLED=true
```

### Schema validation fails
```typescript
// Check response format:
curl http://localhost:3000/health | jq '.'
// Update Zod schema if needed:
// Edit: tests/contract/health.contract.test.ts
```

## 📚 Documentation Links

- [Verification Guide](./OPENAPI-VERIFICATION.md)
- [Implementation Summary](./OPENAPI-SUMMARY.md)
- [Contract Testing Guide](./tests/contract/README.md)

## 🎉 Success Indicators

✅ All indicators should show green:

- [ ] TypeScript compiles without errors
- [ ] Contract tests pass (8/8)
- [ ] OpenAPI spec generated
- [ ] /docs-json returns valid JSON
- [ ] Swagger UI loads at /docs
- [ ] CI workflow passes
- [ ] No security headers missing

## 💡 Common Use Cases

### Add New Contract Test
```typescript
// 1. Create test file
touch tests/contract/auth.contract.test.ts

// 2. Define Zod schema
const LoginResponseSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
});

// 3. Write test
it('should return valid JWT token', async () => {
  const response = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email: 'test@example.com', password: 'password' })
    .expect(200);
  
  const result = LoginResponseSchema.safeParse(response.body);
  expect(result.success).toBe(true);
});
```

### Update OpenAPI Spec
```typescript
// 1. Make changes to controllers
@ApiTags('shipments')
@ApiBearerAuth('JWT-auth')
export class ShipmentsController { ... }

// 2. Rebuild to regenerate spec
pnpm build

// 3. Verify changes
cat openapi/openapi.json | jq '.tags'
```

### Test API Manually
```bash
# Using Thunder Client collection
# 1. Import: openapi/thunder-client-collection.json
# 2. Set baseUrl: http://localhost:3000
# 3. Run requests

# Using curl
curl http://localhost:3000/docs-json | jq '.info'
curl http://localhost:3000/health | jq '.status'
```

---

**Quick Tip:** Bookmark this file for fast reference during development!
