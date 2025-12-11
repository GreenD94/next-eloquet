# Models

Models are the core of NextORM. They define your data structure, validation rules, and business logic.

## Defining a Model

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

## Field Types

### String Fields

```typescript
Field.string()
  .required()           // Field is required
  .optional()          // Field is optional
  .min(2)              // Minimum length
  .max(255)            // Maximum length
  .email()             // Must be valid email
  .url()               // Must be valid URL
  .regex(/pattern/)    // Custom regex pattern
  .default('value')     // Default value
```

### Number Fields

```typescript
Field.number()
  .required()
  .min(0)              // Minimum value
  .max(100)            // Maximum value
  .int()               // Must be integer
  .positive()          // Must be positive
  .default(0)
```

### Boolean Fields

```typescript
Field.boolean()
  .required()
  .default(false)
```

### Date Fields

```typescript
Field.date()
  .required()
  .default(new Date())
```

### Array Fields

```typescript
Field.array('string')  // Array of strings
  .min(1)              // Minimum items
  .max(10)             // Maximum items
```

### Object Fields

```typescript
Field.object()
  .required()
```

## Hooks

### Validation Hooks

```typescript
export class User extends Model {
  static fields = {
    email: Field.string().required().email(),
  };

  static validationHooks = {
    email: async (value: string) => {
      // Check if email already exists
      const exists = await User.where('email', value).exists();
      if (exists) {
        throw new Error('Email already exists');
      }
      return value.toLowerCase();
    },
  };
}
```

### Before Hooks

```typescript
static beforeHooks = {
  create: async (data: any) => {
    // Hash password before creating
    if (data.password) {
      data.password = await hashPassword(data.password);
    }
    data.createdAt = new Date();
    return data;
  },
  update: async (data: any, context) => {
    data.updatedAt = new Date();
    return data;
  },
};
```

### After Hooks

```typescript
static afterHooks = {
  find: async (results: any[]) => {
    // Remove sensitive data
    return results.map(({ password, ...rest }) => rest);
  },
};
```

### Transform Hooks

```typescript
static transformHooks = {
  find: (results: any[]) => {
    // Add computed fields
    return results.map(user => ({
      ...user,
      fullName: `${user.firstName} ${user.lastName}`,
    }));
  },
};
```

## Querying Models

```typescript
// Get all users
const users = await User.all();

// Find by ID (returns array)
const user = await User.find('user-id');

// Chainable queries
const activeUsers = await User
  .where('active', true)
  .where('age', '>', 18)
  .orderBy('name', 'asc')
  .get();

// Pagination
const result = await User
  .where('role', 'admin')
  .paginate(1, 20);
```

## Instance Methods

```typescript
// Create instance
const user = new User();
user.name = 'John';
user.email = 'john@example.com';
await user.save();

// Update instance
user.name = 'Jane';
await user.update();

// Delete instance
await user.delete();
```

## Registration

Models must be registered:

```typescript
import { registerModel } from '@next-orm/core';
import { User } from './user.model';

registerModel(User);
```

