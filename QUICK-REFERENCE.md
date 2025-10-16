# Quick Reference Guide

## 🚀 Daily Development Commands

### Getting Started
```bash
# First time setup
pnpm install
pnpm prepare  # Setup git hooks

# Start development
pnpm dev      # Frontend (Next.js)
pnpm --filter @logistic/backend dev  # Backend
```

### Working with Code
```bash
# Before committing
pnpm lint:fix      # Fix linting issues
pnpm format        # Format code
pnpm type-check    # Check types

# Building
pnpm build         # Build all packages
```

## 📝 Commit Message Format

```bash
<type>(<scope>): <subject>

# Examples:
git commit -m "feat(backend): add user login endpoint"
git commit -m "fix(shared): correct email validation"
git commit -m "docs: update API documentation"
```

### Types
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Formatting
- `refactor` - Code restructure
- `test` - Tests
- `chore` - Maintenance

## 📦 Working with Packages

### Install Dependencies
```bash
# Root workspace
pnpm add -w <package>

# Specific package
pnpm --filter @logistic/backend add <package>
pnpm --filter @logistic/shared add <package>
```

### Run Package Commands
```bash
pnpm --filter @logistic/backend <command>
pnpm --filter @logistic/shared <command>
```

## 🔍 Common Issues

### Git hooks not working?
```bash
pnpm prepare
```

### Import errors?
```bash
pnpm install
pnpm build
```

### Type errors?
```bash
pnpm type-check
```

### Format errors?
```bash
pnpm format
```

## 📚 File Locations

- **Backend**: `apps/backend/src/`
- **Shared**: `packages/shared/src/`
- **Frontend**: `app/`, `components/`, `lib/`
- **Configs**: Root directory

## 🛠️ Useful Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start frontend dev server |
| `pnpm build` | Build all packages |
| `pnpm lint` | Check linting |
| `pnpm lint:fix` | Fix linting issues |
| `pnpm format` | Format all files |
| `pnpm format:check` | Check formatting |
| `pnpm type-check` | TypeScript check |

## 🔗 Resources

- [README.md](./README.md) - Full documentation
- [CONTRIBUTING.md](./CONTRIBUTING.md) - Contribution guide
- [SECURITY.md](./SECURITY.md) - Security policy
- [SETUP-SUMMARY.md](./SETUP-SUMMARY.md) - Setup details
