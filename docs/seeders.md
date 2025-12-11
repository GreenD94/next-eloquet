# Seeders

NextORM provides a Laravel-style seeder system for populating your database with test data.

## Creating Seeders

Seeders must follow a specific naming convention:

```
YYYYMMDDHHMMSS_SeederName.ts
```

Example: `20240101000000_UserSeeder.ts`

### Seeder Structure

```typescript
import { Seeder } from '@next-orm/core';
import { SeederResult } from '@next-orm/core/types';

export class UserSeeder extends Seeder {
  async run(): Promise<SeederResult> {
    const recordsCreated = [];

    // Check if user already exists
    const exists = await this.recordExists('users', { email: 'admin@example.com' });
    if (exists) {
      return {
        name: 'UserSeeder',
        success: true,
        recordsCreated: 0,
      };
    }

    // Create users
    const userId = await this.createRecord('users', {
      email: 'admin@example.com',
      name: 'Admin User',
      role: 'admin',
      createdAt: new Date(),
    });
    recordsCreated.push(userId);

    return {
      name: 'UserSeeder',
      success: true,
      recordsCreated: recordsCreated.length,
    };
  }
}
```

## Seeder Methods

### createRecord

Create a single record:

```typescript
const id = await this.createRecord('users', {
  name: 'John Doe',
  email: 'john@example.com',
});
```

### createRecords

Create multiple records:

```typescript
const ids = await this.createRecords('users', [
  { name: 'John', email: 'john@example.com' },
  { name: 'Jane', email: 'jane@example.com' },
]);
```

### recordExists

Check if a record exists:

```typescript
const exists = await this.recordExists('users', { email: 'john@example.com' });
```

## Running Seeders

### Using SeederRunner

```typescript
import { SeederRunner } from '@next-orm/core';
import { initializeORM } from '@next-orm/core';

// Initialize ORM first
await initializeORM({
  connection: {
    uri: process.env.MONGODB_URI!,
    database: process.env.MONGODB_DATABASE_NAME!,
  },
});

// Run all seeders
const results = await SeederRunner.runSeeders('./database/seeders');

// Check results
for (const result of results) {
  if (result.success) {
    console.log(`✅ ${result.name}: ${result.recordsCreated} records created`);
  } else {
    console.error(`❌ ${result.name}: ${result.error}`);
  }
}
```

### Running Specific Seeder

```typescript
const result = await SeederRunner.runSeeder('./database/seeders', 'UserSeeder');
```

## Seeder Tracking

Seeders are automatically tracked in the `_seeders` collection. Once a seeder has run, it won't run again unless you clear the tracking.

### Check if Seeder Has Run

```typescript
import { SeederTracker } from '@next-orm/core';

const hasRun = await SeederTracker.hasRun('UserSeeder');
```

### Get All Run Seeders

```typescript
const seeders = await SeederTracker.getAllRun();
```

### Clear Tracking (for testing)

```typescript
await SeederTracker.clear();
```

## Seeder Ordering

Seeders run in numeric order based on their timestamp prefix:

- `20240101000000_UserSeeder.ts` runs first
- `20240101000001_RoleSeeder.ts` runs second
- `20240102000000_ProductSeeder.ts` runs third

## Best Practices

1. **Make seeders idempotent**: Check if data exists before creating
2. **Use descriptive names**: Make seeder names clear and descriptive
3. **Group related data**: Create separate seeders for different data types
4. **Use timestamps**: Ensure proper ordering with timestamp prefixes
5. **Handle errors**: Return appropriate error messages in results

## Example: Complete Seeder

```typescript
import { Seeder } from '@next-orm/core';
import { SeederResult } from '@next-orm/core/types';
import bcrypt from 'bcryptjs';

export class UserSeeder extends Seeder {
  async run(): Promise<SeederResult> {
    const recordsCreated = [];

    const users = [
      {
        email: 'admin@example.com',
        name: 'Admin User',
        password: await bcrypt.hash('password123', 10),
        role: 'admin',
      },
      {
        email: 'user@example.com',
        name: 'Regular User',
        password: await bcrypt.hash('password123', 10),
        role: 'user',
      },
    ];

    for (const userData of users) {
      const exists = await this.recordExists('users', { email: userData.email });
      if (!exists) {
        const id = await this.createRecord('users', {
          ...userData,
          createdAt: new Date(),
        });
        recordsCreated.push(id);
      }
    }

    return {
      name: 'UserSeeder',
      success: true,
      recordsCreated: recordsCreated.length,
    };
  }
}
```

