# Hooks

Hooks allow you to intercept and modify data at various stages of the ORM lifecycle.

## Hook Types

### Validation Hooks

Run before field validation to transform or validate field values.

```typescript
static validationHooks = {
  email: async (value: string, field: string, model: any) => {
    // Check uniqueness
    const exists = await User.where('email', value).exists();
    if (exists) {
      throw new Error('Email already exists');
    }
    // Transform value
    return value.toLowerCase();
  },
};
```

### Before Hooks

Run before database operations (create, update, delete).

```typescript
static beforeHooks = {
  create: async (data: any, context) => {
    // Hash password
    if (data.password) {
      data.password = await hashPassword(data.password);
    }
    // Add timestamps
    data.createdAt = new Date();
    return data;
  },
  update: async (data: any, context) => {
    data.updatedAt = new Date();
    return data;
  },
  delete: async (data: any, context) => {
    // Soft delete
    data.deletedAt = new Date();
    return data;
  },
};
```

### After Hooks

Run after database operations (find, create, update, delete).

```typescript
static afterHooks = {
  find: async (results: any[], context) => {
    // Remove sensitive data
    return results.map(({ password, ...rest }) => rest);
  },
  create: async (results: any[], context) => {
    // Send welcome email
    for (const user of results) {
      await sendWelcomeEmail(user.email);
    }
    return results;
  },
};
```

### Transform Hooks

Run before returning data to client (final transformation).

```typescript
static transformHooks = {
  find: (results: any[]) => {
    // Add computed fields
    return results.map(user => ({
      ...user,
      fullName: `${user.firstName} ${user.lastName}`,
      displayName: `${user.name} (${user.email})`,
    }));
  },
  create: (results: any[]) => {
    // Format response
    return results.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
    }));
  },
};
```

## Hook Context

Hooks receive a context object with operation information:

```typescript
{
  operation: 'create' | 'update' | 'delete' | 'find',
  query?: any,        // Query used (for update/delete)
  model?: typeof Model, // Model class
}
```

## Hook Execution Order

1. **Validation Hooks** - Field-level validation
2. **Before Hooks** - Pre-database operations
3. **Database Operation** - Actual database operation
4. **After Hooks** - Post-database operations
5. **Transform Hooks** - Final data transformation

## Examples

### Password Hashing

```typescript
static beforeHooks = {
  create: async (data: any) => {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return data;
  },
  update: async (data: any) => {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return data;
  },
};
```

### Soft Deletes

```typescript
static beforeHooks = {
  delete: async (data: any) => {
    // Instead of deleting, mark as deleted
    data.deletedAt = new Date();
    return data;
  },
};

static afterHooks = {
  find: async (results: any[]) => {
    // Filter out soft-deleted records
    return results.filter(r => !r.deletedAt);
  },
};
```

### Audit Logging

```typescript
static afterHooks = {
  create: async (results: any[], context) => {
    for (const record of results) {
      await AuditLog.create({
        action: 'create',
        model: 'User',
        recordId: record._id,
        timestamp: new Date(),
      });
    }
    return results;
  },
};
```

## Best Practices

1. **Keep hooks simple**: Don't put complex business logic in hooks
2. **Handle errors**: Always handle errors gracefully
3. **Make hooks async**: Use async/await for database operations
4. **Return transformed data**: Always return the modified data
5. **Use context**: Leverage context for conditional logic

