```markdown
# GitHub Pages Deployment Configuration

## Setting Up GitHub Pages

1. **Enable GitHub Pages**
   - Go to your repository Settings
   - Navigate to Pages section
   - Under "Build and deployment", set Source to "GitHub Actions"

2. **Configure Base Path (if needed)**
   
   If deploying to a project page (e.g., `username.github.io/repo-name`), you need to set the base path:

   In `vite.config.ts`, add:
   ```typescript
   export default defineConfig({
     base: '/repo-name/', // Replace with your repository name
     // ... rest of config
   });
   ```

   If deploying to a user/org page (e.g., `username.github.io`), keep base as `'/'` or omit it.

3. **Push to Main Branch**
   
   The CI/CD workflow will automatically:
   - Run tests and build
   - Deploy to GitHub Pages (on main branch only)

## Workflow Details

The `.github/workflows/ci-cd.yml` workflow:

- **Triggers**: On push to main, and on pull requests
- **Jobs**:
  1. `build-and-test`: Runs linter, tests with coverage, and builds
  2. `deploy`: Deploys to GitHub Pages (main branch only)

## Coverage Reporting

Coverage reports are uploaded to Codecov. To enable:

1. Sign up at [codecov.io](https://codecov.io) with your GitHub account
2. Add your repository
3. Add `CODECOV_TOKEN` to repository secrets (Settings → Secrets → Actions)

## Local Testing Before Deploy

```bash
# Run full test suite with coverage
npm run test:coverage

# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

## Troubleshooting

### Deployment fails
- Check that GitHub Pages is enabled in repository settings
- Verify the workflow has write permissions (Settings → Actions → General → Workflow permissions)

### 404 errors on deployed site
- Check if `base` path in vite.config.ts matches your repository name
- Ensure all asset paths are relative

### Tests fail in CI but pass locally
- Check Node.js version matches (workflow uses Node 20)
- Clear npm cache: `npm ci` (clean install)

```
