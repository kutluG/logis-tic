# Contract Testing

Contract tests verify that API responses match expected schemas and maintain API stability across versions.

## What are Contract Tests?

Contract tests ensure:
- API responses match documented schemas
- Breaking changes are detected early
- API consumers can rely on response structure
- Documentation stays in sync with implementation

## Running Contract Tests

```bash
# Run all contract tests
pnpm test:contract

# Run with coverage
pnpm test:contract --coverage

# Run in watch mode (development)
pnpm vitest --config vitest.contract.config.mts
```

## Writing Contract Tests

### 1. Define Expected Schema

Use Zod to define the expected response schema:

```typescript
import { z } from 'zod';

const UserResponseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  createdAt: z.string().datetime(),
});
```

### 2. Create Contract Test

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { UserResponseSchema } from './schemas';

describe('Users API Contract', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/users/:id should match schema', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/users/123')
      .set('Authorization', 'Bearer <token>');

    expect(response.status).toBe(200);

    // Validate schema
    const parseResult = UserResponseSchema.safeParse(response.body);
    expect(parseResult.success).toBe(true);
  });
});
```

## Test Organization

```
tests/contract/
├── setup.ts                          # Global setup
├── health.contract.test.ts           # Health check contracts
├── auth/
│   ├── login.contract.test.ts        # Login endpoint contracts
│   └── register.contract.test.ts     # Register endpoint contracts
├── shipments/
│   ├── create.contract.test.ts       # Create shipment contracts
│   └── list.contract.test.ts         # List shipments contracts
└── schemas/
    ├── common.schemas.ts             # Shared schemas
    ├── user.schemas.ts               # User response schemas
    └── shipment.schemas.ts           # Shipment response schemas
```

## Best Practices

### 1. Test Public API Only
Contract tests should only test public API endpoints, not internal implementation details.

### 2. Use Realistic Data
Use realistic test data that matches production scenarios.

### 3. Test Error Cases
Don't just test happy paths. Test error responses too:

```typescript
it('should return 404 for non-existent resource', async () => {
  const response = await request(app.getHttpServer())
    .get('/api/v1/users/non-existent-id');

  expect(response.status).toBe(404);

  const ErrorSchema = z.object({
    statusCode: z.literal(404),
    message: z.string(),
    error: z.literal('Not Found'),
  });

  expect(ErrorSchema.safeParse(response.body).success).toBe(true);
});
```

### 4. Validate Security Headers
Ensure security headers are present:

```typescript
it('should include security headers', async () => {
  const response = await request(app.getHttpServer()).get('/health');

  expect(response.headers['x-content-type-options']).toBe('nosniff');
  expect(response.headers).not.toHaveProperty('x-powered-by');
});
```

### 5. Test Response Times
Verify performance contracts:

```typescript
it('should respond within acceptable time', async () => {
  const startTime = Date.now();
  await request(app.getHttpServer()).get('/api/v1/users');
  const duration = Date.now() - startTime;

  expect(duration).toBeLessThan(1000); // < 1 second
});
```

## CI/CD Integration

Contract tests run automatically in GitHub Actions:

```yaml
- name: Run Contract Tests
  run: pnpm test:contract
```

## Troubleshooting

### Test Fails with "Cannot find module"
Install missing dependencies:
```bash
pnpm add -D supertest @types/supertest
```

### Database Connection Errors
Ensure `.env.test` file exists with test database credentials.

### Schema Validation Fails
Check the actual response shape:
```typescript
const parseResult = Schema.safeParse(response.body);
if (!parseResult.success) {
  console.log('Validation errors:', parseResult.error.errors);
  console.log('Actual response:', response.body);
}
```

## Resources

- [Zod Documentation](https://zod.dev/)
- [Vitest Documentation](https://vitest.dev/)
- [Supertest Documentation](https://github.com/ladjs/supertest)
- [Contract Testing Guide](https://martinfowler.com/bliki/ContractTest.html)
