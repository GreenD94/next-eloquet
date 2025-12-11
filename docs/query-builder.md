# Query Builder

NextORM provides an Eloquent-like query builder for building database queries.

## Basic Queries

### Get All Records

```typescript
const users = await User.all();
// Always returns an array
```

### Find by ID

```typescript
const user = await User.find('user-id');
// Returns array with one item or empty array
```

### First Record

```typescript
const user = await User.first();
// Returns array with first record or empty array
```

## Where Clauses

### Simple Where

```typescript
// Two parameters: field and value
const users = await User.where('role', 'admin').get();

// Three parameters: field, operator, value
const users = await User.where('age', '>', 18).get();
```

### Multiple Where Clauses

```typescript
const users = await User
  .where('role', 'admin')
  .where('active', true)
  .where('age', '>', 18)
  .get();
```

### Supported Operators

- `=` - Equal (default)
- `!=` - Not equal
- `>` - Greater than
- `>=` - Greater than or equal
- `<` - Less than
- `<=` - Less than or equal
- `in` - In array
- `notIn` - Not in array
- `like` - Pattern match (regex)
- `exists` - Field exists

### Examples

```typescript
// In array
const users = await User.where('role', 'in', ['admin', 'user']).get();

// Pattern match
const users = await User.where('email', 'like', '%@gmail.com').get();

// Field exists
const users = await User.where('deletedAt', 'exists', false).get();
```

## Ordering

```typescript
const users = await User
  .orderBy('name', 'asc')
  .get();

const users = await User
  .orderBy('createdAt', 'desc')
  .get();
```

## Pagination

```typescript
const result = await User
  .where('active', true)
  .paginate(1, 20);

// Returns:
// {
//   data: [...],
//   pagination: {
//     page: 1,
//     pageSize: 20,
//     total: 100,
//     totalPages: 5
//   }
// }
```

## Limit and Skip

```typescript
const users = await User
  .limit(10)
  .skip(20)
  .get();
```

## Count and Exists

```typescript
// Count records
const count = await User.where('active', true).count();

// Check if any records exist
const exists = await User.where('email', 'test@example.com').exists();
```

## Update and Delete

```typescript
// Update matching records
const updated = await User
  .where('role', 'admin')
  .update({ active: false });

// Delete matching records
const deleted = await User
  .where('deletedAt', 'exists', true)
  .delete();
```

## Complex Queries

```typescript
const users = await User
  .where('role', 'admin')
  .where(function(query) {
    query.where('active', true)
         .orWhere('trialEndsAt', '>', new Date());
  })
  .orderBy('createdAt', 'desc')
  .limit(10)
  .get();
```

## Important Notes

- All query methods return arrays, even for single items
- Use `first()` to get the first result (still returns array)
- Use `find()` to get by ID (still returns array)
- Queries are chainable and immutable

