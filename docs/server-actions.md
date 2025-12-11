# Server Actions

NextORM auto-generates CRUD server actions for all registered models.

## Auto-Generated Actions

For each registered model, the following actions are available:

- `get[Model]ServerAction` - Get records
- `post[Model]ServerAction` - Create record
- `update[Model]ServerAction` - Update records
- `delete[Model]ServerAction` - Delete records

## Get Action

```typescript
import { getModelServerAction } from '@next-orm/core/server-actions';

const result = await getModelServerAction('User', {
  query: {
    where: [
      { field: 'role', operator: '=', value: 'admin' },
    ],
    pagination: {
      page: 1,
      pageSize: 10,
    },
    sort: {
      field: 'name',
      direction: 'asc',
    },
  },
});

// Result:
// {
//   success: true,
//   data: [...], // Always array
//   pagination: {
//     page: 1,
//     pageSize: 10,
//     total: 100,
//     totalPages: 10
//   }
// }
```

## Post Action (Create)

```typescript
import { postModelServerAction } from '@next-orm/core/server-actions';

const result = await postModelServerAction('User', {
  data: {
    name: 'John Doe',
    email: 'john@example.com',
    age: 30,
  },
});

// Result:
// {
//   success: true,
//   data: [{ _id: '...', name: 'John Doe', ... }] // Always array
// }
```

## Update Action

```typescript
import { updateModelServerAction } from '@next-orm/core/server-actions';

const result = await updateModelServerAction('User', {
  query: {
    where: [
      { field: '_id', operator: '=', value: 'user-id' },
    ],
  },
  data: {
    name: 'Jane Doe',
    age: 31,
  },
});

// Result:
// {
//   success: true,
//   data: [{ _id: '...', name: 'Jane Doe', ... }] // Always array
// }
```

## Delete Action

```typescript
import { deleteModelServerAction } from '@next-orm/core/server-actions';

const result = await deleteModelServerAction('User', {
  query: {
    where: [
      { field: '_id', operator: '=', value: 'user-id' },
    ],
  },
});

// Result:
// {
//   success: true,
//   data: []
// }
```

## Using in Next.js Server Actions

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

## Error Handling

All actions return a result with `success` and optional `error`:

```typescript
const result = await getModelServerAction('User', { query: {} });

if (!result.success) {
  console.error(result.error);
  return;
}

// Use result.data
const users = result.data;
```

## Query Configuration

### Where Clauses

```typescript
where: [
  { field: 'name', operator: '=', value: 'John' },
  { field: 'age', operator: '>', value: 18 },
  { field: 'role', operator: 'in', value: ['admin', 'user'] },
]
```

### Pagination

```typescript
pagination: {
  page: 1,
  pageSize: 10,
}
```

### Sorting

```typescript
sort: {
  field: 'name',
  direction: 'asc', // or 'desc'
}
```

## Important Notes

- All actions return arrays in `data`, even for single items
- Use `result.data[0]` to get the first item
- Actions automatically run validation and hooks
- Actions are type-safe when used with registered models

