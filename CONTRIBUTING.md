# Contributing to Logistic Monorepo

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing](#testing)

## 📜 Code of Conduct

We are committed to providing a welcoming and inclusive environment for all contributors. Please:

- Be respectful and constructive in all interactions
- Accept constructive criticism gracefully
- Focus on what is best for the community
- Show empathy towards other community members

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20.0.0
- pnpm >= 8.0.0
- Git

### Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/logistic.git
   cd logistic
   ```
3. Install dependencies:
   ```bash
   pnpm install
   ```
4. Create a new branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```

## 🔄 Development Workflow

### Running the Project

```bash
# Install dependencies
pnpm install

# Run backend in development mode
pnpm --filter @logistic/backend dev

# Run frontend in development mode
pnpm dev

# Build all packages
pnpm build

# Run tests (when available)
pnpm test
```

### Code Quality Checks

Before committing, ensure your code passes all checks:

```bash
# Run linter
pnpm lint

# Fix linting issues
pnpm lint:fix

# Check formatting
pnpm format:check

# Format code
pnpm format

# Type check
pnpm type-check
```

## 💬 Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation only changes
- **style**: Code style changes (formatting, missing semi-colons, etc.)
- **refactor**: Code change that neither fixes a bug nor adds a feature
- **perf**: Performance improvements
- **test**: Adding or updating tests
- **build**: Changes to build system or dependencies
- **ci**: Changes to CI/CD configuration
- **chore**: Other changes that don't modify src or test files

### Examples

```bash
feat(backend): add user authentication endpoint

fix(shared): correct result type inference

docs(readme): update installation instructions

refactor(backend): simplify error handling logic
```

### Commit Message Rules

- Use imperative mood ("add" not "added" or "adds")
- Don't capitalize first letter
- No period at the end
- Keep subject line under 100 characters
- Separate subject from body with blank line
- Use body to explain what and why, not how

## 🔀 Pull Request Process

### Before Submitting

1. Ensure all tests pass (when available)
2. Run `pnpm lint` and fix all issues
3. Run `pnpm format` to format code
4. Run `pnpm type-check` to ensure type safety
5. Update documentation if needed
6. Add tests for new features

### Submitting a PR

1. Push your changes to your fork
2. Create a pull request from your fork to the main repository
3. Fill out the PR template completely
4. Link any related issues
5. Request review from maintainers

### PR Title Format

PR titles should follow the same format as commit messages:

```
feat(backend): add user authentication
fix(shared): correct type definitions
docs: update contributing guidelines
```

### Review Process

- At least one maintainer must approve the PR
- All CI checks must pass
- No unresolved review comments
- Branch must be up to date with main

## 🎨 Coding Standards

### TypeScript

- Use TypeScript strict mode
- Avoid `any` type (use `unknown` if necessary)
- Use type imports: `import type { Type } from 'module'`
- Prefer interfaces for object types
- Use enums sparingly; prefer union types

### Code Style

- Use 2 spaces for indentation
- Use single quotes for strings
- Add semicolons at the end of statements
- Use trailing commas in multi-line objects/arrays
- Maximum line length: 100 characters
- Use `const` by default, `let` only when reassignment is needed
- Never use `var`

### Naming Conventions

- **Variables/Functions**: camelCase (`getUserById`)
- **Classes/Interfaces/Types**: PascalCase (`UserService`, `UserData`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRY_COUNT`)
- **Files**: kebab-case for utilities, PascalCase for components
- **Folders**: kebab-case

### File Organization

```typescript
// 1. Imports (grouped)
import type { Type } from 'external';
import { function } from 'external';
import type { LocalType } from './local';
import { localFunction } from './local';

// 2. Types/Interfaces
export type MyType = {
  id: string;
};

// 3. Constants
const CONSTANT_VALUE = 100;

// 4. Implementation
export const myFunction = () => {
  // implementation
};
```

## 🧪 Testing

### Writing Tests

- Write tests for all new features
- Maintain or improve code coverage
- Use descriptive test names
- Follow AAA pattern: Arrange, Act, Assert

### Running Tests

```bash
# Run all tests (when available)
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage
```

## 📦 Working with Workspaces

### Adding Dependencies

```bash
# Add to root workspace
pnpm add -w <package>

# Add to specific workspace
pnpm --filter @logistic/backend add <package>

# Add dev dependency
pnpm --filter @logistic/backend add -D <package>
```

### Creating New Packages

1. Create package directory: `packages/new-package/`
2. Add `package.json` with proper naming: `@logistic/new-package`
3. Add `tsconfig.json` extending base config
4. Add to `pnpm-workspace.yaml` if needed
5. Update root `README.md`

## 🐛 Bug Reports

When reporting bugs, please include:

- Clear, descriptive title
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (Node version, OS, etc.)
- Screenshots or logs if applicable

## 💡 Feature Requests

When suggesting features, please include:

- Clear use case
- Proposed solution
- Alternative solutions considered
- Any breaking changes

## 📞 Questions?

- Open a discussion in GitHub Discussions
- Join our community chat (if available)
- Contact maintainers via email

## 🙏 Thank You!

Your contributions make this project better. We appreciate your time and effort!

---

**Happy Coding!** 🚀
