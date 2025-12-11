# Getting Started

## Installation

```bash
npm install @next-orm/core mongodb
```

## Quick Start

### 1. Initialize ORM

Create a setup file (e.g., `lib/orm-setup.ts`):

```typescript
import { initializeORM } from '@next-orm/core';
import { registerModels } from '@/features/core/models';

export async function setupORM() {
  await initializeORM({
    connection: {
      uri: process.env.MONGODB_URI!,
      database: process.env.MONGODB_DATABASE_NAME || 'myapp',
    },
    models: registerModels, // Function that registers all models
  });
}
```

### 2. Define a Model

Create a model file (e.g., `features/core/models/user.model.ts`):

```typescript
import { Model, Field } from '@next-orm/core';

export class User extends Model {
  static collection = 'users';
  
  static fields = {
    email: Field.string().required().email(),
    name: Field.string().required().min(2),
    age: Field.number().optional().min(0),
    active: Field.boolean().default(true),
  };
}
```

### 3. Register Models

Create `features/core/models/index.ts`:

```typescript
import { registerModel } from '@next-orm/core';
import { User } from './user.model';

export function registerModels() {
  registerModel(User);
}
```

### 4. Initialize in Your App

In `app/layout.tsx` or `app/providers.tsx`:

```typescript
import { setupORM } from '@/lib/orm-setup';

// Initialize on app startup
await setupORM();
```

### 5. Use in Server Actions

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

export async function createUserAction(data: any) {
  return postModelServerAction('User', { data });
}
```

### 6. Use in Components

```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { listUsersAction } from '@/features/core/server-actions/users/users-actions';

export function UserList() {
  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => listUsersAction(1, 10),
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      {data?.data?.map((user) => (
        <div key={user._id}>{user.name}</div>
      ))}
    </div>
  );
}
```

## Next Steps

- Read about [Models](./models.md)
- Learn about [Query Builder](./query-builder.md)
- Explore [Server Actions](./server-actions.md)
- Set up [Seeders](./seeders.md)
- Configure [CMS Admin](./cms-admin.md)

