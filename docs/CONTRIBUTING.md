````markdown
# Contributing to HAR Viewer

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`
4. Run tests: `npm run test:watch`

## Code Quality Standards

### Testing Requirements

All contributions must include tests and maintain **90%+ coverage**:

```bash
# Run tests with coverage
npm run test:coverage

# Coverage report will show if your changes meet the threshold
```

**What to test:**
- ✅ New utility functions (unit tests)
- ✅ New components (component tests)
- ✅ New features (integration tests)
- ✅ Edge cases and error handling
- ✅ User interactions (clicks, input changes)

**Example test structure:**
```typescript
// src/utils/__tests__/myUtil.test.ts
import { describe, it, expect } from 'vitest'
import { myFunction } from '../myUtil'

describe('myFunction', () => {
  it('should handle normal case', () => {
    expect(myFunction('input')).toBe('output')
  })

  it('should handle edge case', () => {
    expect(myFunction('')).toBe('')
  })
})
```

### Code Style

- Follow existing code patterns
- Use TypeScript strict mode
- Use functional components with hooks
- Prefer named exports
- No comments unless necessary for complex logic

### Linting

```bash
# Run linter
npm run lint

# Linter must pass with zero errors
```

## Pull Request Process

1. **Create a branch**: `git checkout -b feature/your-feature`
2. **Make changes**: Write code and tests
3. **Run tests**: `npm run test:coverage`
4. **Run linter**: `npm run lint`
5. **Build**: `npm run build`
6. **Commit**: Use clear, descriptive commit messages
7. **Push**: `git push origin feature/your-feature`
8. **Open PR**: Describe your changes and link any related issues

### PR Checklist

- [ ] Tests added/updated and passing
- [ ] Coverage meets 90% threshold
- [ ] Linting passes
- [ ] Build succeeds
- [ ] Functionality tested manually
- [ ] Documentation updated (if needed)
- [ ] Commit messages are clear

## CI/CD Pipeline

When you open a PR, GitHub Actions will automatically:

1. Install dependencies
2. Run linter
3. Run tests with coverage
4. Check coverage thresholds (must be ≥90%)
5. Build production bundle

**Your PR will only be merged if all checks pass.**

## Feature Requests

Have an idea? Open an issue with:
- Clear description of the feature
- Use case and benefits
- Any implementation ideas

## Bug Reports

Found a bug? Open an issue with:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Browser and version
- Sample HAR file (if relevant, sanitized of sensitive data!)

## Questions?

Open a discussion or issue for any questions about contributing!

````
