# Quick Reference: Testing & Linting

## Test Commands

```powershell
# Run all tests
pnpm test

# Watch mode (re-run on file changes)
pnpm test:watch

# Coverage report
pnpm test:cov

# Interactive UI
pnpm test:ui

# Backend tests only
pnpm --filter @logistic/backend test
```

## Lint & Format

```powershell
# Check for issues
pnpm lint

# Auto-fix issues
pnpm lint:fix

# Format all files
pnpm format

# Check formatting
pnpm format:check
```

## Build

```powershell
# Type check
pnpm type-check

# Build all packages
pnpm build

# Clean build artifacts
pnpm --filter @logistic/backend clean
```

## Development Workflow

```powershell
# 1. Start dev server
pnpm --filter @logistic/backend start:dev

# 2. Run tests in watch mode (new terminal)
pnpm test:watch

# 3. Fix linting issues before commit
pnpm lint:fix
```

## Coverage Thresholds

All thresholds set to **80%**:
- Lines: 80%
- Functions: 80%
- Branches: 80%
- Statements: 80%

## Test File Patterns

- **Location**: Co-located with source files
- **Pattern**: `*.spec.ts`
- **Example**: 
  - Source: `src/health/health.controller.ts`
  - Test: `src/health/health.controller.spec.ts`

## ESLint Rules Highlights

### Must Fix
- ❌ Floating promises (unhandled async)
- ❌ Unused imports
- ❌ Incorrect import order
- ❌ Type-only imports not using `type` keyword

### Auto-Fixable
- ✅ Import ordering
- ✅ Unused imports removal
- ✅ Consistent type imports
- ✅ Newlines after imports

## Pre-commit Hooks

Husky runs automatically:
1. **lint-staged**: Fix and format staged files
2. **commitlint**: Validate commit message format

## Vitest Features

- ✅ Fast (SWC compiler)
- ✅ Watch mode
- ✅ UI mode (`pnpm test:ui`)
- ✅ V8 coverage
- ✅ Fake timers (`vi.useFakeTimers()`)
- ✅ Spies and mocks (`vi.spyOn()`)

## Common Test Patterns

### Basic Test
```typescript
it('should work', () => {
  expect(true).toBe(true);
});
```

### Mock Service
```typescript
const spy = vi.spyOn(service, 'method');
controller.endpoint();
expect(spy).toHaveBeenCalledOnce();
```

### Fake Timers
```typescript
vi.useFakeTimers();
vi.advanceTimersByTime(1000);
```

## Status Check

Run before committing:
```powershell
pnpm test && pnpm lint && pnpm format:check
```

All should pass! ✅
