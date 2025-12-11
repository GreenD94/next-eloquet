# Publishing Guide

This guide explains how to publish @next-orm/core to npm.

## Prerequisites

1. npm account created at https://www.npmjs.com/signup
2. Package built and tested
3. Version updated

## Steps

### 1. Login to npm

```bash
npm login
```

Enter your npm credentials.

### 2. Update Version

```bash
# Patch version (0.1.0 -> 0.1.1)
npm version patch

# Minor version (0.1.0 -> 0.2.0)
npm version minor

# Major version (0.1.0 -> 1.0.0)
npm version major
```

### 3. Build Package

```bash
npm run build
```

### 4. Run Tests

```bash
npm run test:run
```

Ensure all tests pass before publishing.

### 5. Dry Run

Test what will be published:

```bash
npm publish --dry-run
```

This shows what files will be included without actually publishing.

### 6. Publish

```bash
npm publish
```

For scoped packages (like @next-orm/core), you may need:

```bash
npm publish --access public
```

### 7. Verify

Check your package on npm:

```bash
npm view @next-orm/core
```

Or visit: https://www.npmjs.com/package/@next-orm/core

## Package Configuration

The `package.json` includes:

- `files`: Only `dist`, `README.md`, and `docs` are published
- `publishConfig`: Set to `public` for scoped packages
- `prepublishOnly`: Automatically builds and tests before publishing

## Updating Package

For updates:

1. Make changes
2. Update version: `npm version patch|minor|major`
3. Build: `npm run build`
4. Test: `npm run test:run`
5. Publish: `npm publish`

## Troubleshooting

### Authentication Error

If you get authentication errors:

```bash
npm login
```

### Package Name Taken

If the package name is taken, update `package.json`:

```json
{
  "name": "@your-username/next-orm-core"
}
```

### Scoped Package Access

For scoped packages, ensure `publishConfig` is set:

```json
{
  "publishConfig": {
    "access": "public"
  }
}
```

## Post-Publishing

After publishing:

1. Create a git tag: `git tag v0.1.0`
2. Push tags: `git push --tags`
3. Update documentation if needed
4. Announce release

