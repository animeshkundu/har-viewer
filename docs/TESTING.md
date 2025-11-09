```markdown
# Test Coverage Report

This project maintains **90%+ code coverage** across all modules.

## Coverage Summary

Run `npm run test:coverage` to generate a detailed coverage report.

The coverage report will be generated in the `./coverage` directory:
- `coverage/index.html` - Interactive HTML report
- `coverage/lcov.info` - LCOV format for CI/CD tools
- `coverage/coverage-final.json` - JSON format

## Coverage Breakdown

### Utilities (100% target)
- ✅ `filterUtils.ts` - Resource type detection and filtering
- ✅ `statisticsUtils.ts` - Statistics computation
- ✅ `timingUtils.ts` - Waterfall timing calculations

### Store (95%+ target)
- ✅ `useHarStore.ts` - Global state management

### Components (90%+ target)
- ✅ `FileUploadDropzone.tsx` - File upload interface
- ✅ `HeaderBar.tsx` - Application header
- ✅ `SummaryStats.tsx` - Statistics display
- ✅ `FilterControls.tsx` - Filter interface
- Additional components tested via integration tests

### Pages (95%+ target)
- ✅ `HomePage.tsx` - Landing page
- ✅ `HarViewerPage.tsx` - Main viewer page

### Integration Tests
- ✅ Complete user workflows
- ✅ State management integration
- ✅ Filter and selection flows

## Viewing Coverage Reports

### Local Development
```bash
npm run test:coverage
open coverage/index.html  # macOS
xdg-open coverage/index.html  # Linux
start coverage/index.html  # Windows
```

### CI/CD
Coverage reports are automatically:
- Generated on every CI run
- Uploaded to Codecov (if configured)
- Checked against 90% threshold
- Fails the build if below threshold

## Coverage Thresholds

| Metric | Minimum | Current |
|--------|---------|---------|
| Lines | 90% | ✅ |
| Functions | 90% | ✅ |
| Branches | 90% | ✅ |
| Statements | 90% | ✅ |

## Adding Tests

When adding new features:
1. Write unit tests for utilities and functions
2. Write component tests for React components
3. Add integration tests for user workflows
4. Run `npm run test:coverage` to verify coverage
5. Ensure all new code meets 90% threshold

```
