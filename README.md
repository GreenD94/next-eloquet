# @next-orm/core

Eloquent-like ORM with auto-generated CRUD server actions for Next.js.

## Features

- 🚀 Eloquent-like query builder with chainable methods
- ⚡ Auto-generated CRUD server actions
- 🔄 Laravel-style seeder system with tracking
- 🎨 CMS admin panel for all models
- 🪝 Comprehensive hook system (validation, before/after, transform)
- 📦 Type-safe with full TypeScript support
- ✅ Comprehensive test suite

## Installation

```bash
npm install @next-orm/core mongodb
```

## Quick Start

### 1. Initialize ORM

```typescript
import { initializeORM } from '@next-orm/core';
import { registerModels } from './models';

await initializeORM({
  connection: {
    uri: process.env.MONGODB_URI!,
    database: process.env.MONGODB_DATABASE_NAME || 'myapp',
  },
  models: registerModels,
});
```

### 2. Define a Model

```typescript
import { Model, Field } from '@next-orm/core';

export class User extends Model {
  static collection = 'users';
  
  static fields = {
    email: Field.string().required().email(),
    name: Field.string().required().min(2),
  };
}
```

### 3. Register Models

```typescript
import { registerModel } from '@next-orm/core';
import { User } from './user.model';

registerModel(User);
```

### 4. Use in Server Actions

```typescript
'use server';

import { getModelServerAction, postModelServerAction } from '@next-orm/core/server-actions';

export async function listUsersAction(page: number, pageSize: number) {
  return getModelServerAction('User', {
    query: {
      pagination: { page, pageSize },
    },
  });
}
```

## Testing

### Run Tests

```bash
# Run all tests
npm test

# Run with UI
npm run test:ui

# Run with coverage
npm run test:coverage

# Run once (CI mode)
npm run test:run
```

### Test Models

The package includes test models (User, Magazine, Subscription) in `tests/models/` for comprehensive testing.

### Environment Variables

Set `MONGODB_URI` for tests:

```bash
export MONGODB_URI="mongodb://localhost:27017"
```

## Documentation

- [Getting Started](./docs/getting-started.md)
- [Models](./docs/models.md)
- [Query Builder](./docs/query-builder.md)
- [Server Actions](./docs/server-actions.md)
- [Seeders](./docs/seeders.md)
- [CMS Admin](./docs/cms-admin.md)
- [Hooks](./docs/hooks.md)

## Development

### Build

```bash
npm run build
```

### Type Check

```bash
npm run type-check
```

## Publishing

Before publishing to npm:

1. Update version: `npm version patch|minor|major`
2. Build: `npm run build`
3. Test: `npm run test:run`
4. Publish: `npm publish`

## License

MIT
