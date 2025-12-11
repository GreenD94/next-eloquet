import { describe, it, expect, beforeEach } from 'vitest';
import { Model, Field, registerModel, initializeORM } from '../../src';
import { getModelServerAction, postModelServerAction } from '../../src/server-actions';
import { getConnection } from '../../src/orm/connection';

describe('CRUD Operations', () => {
  beforeEach(async () => {
    // Initialize ORM
    await initializeORM({
      connection: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
        database: process.env.MONGODB_TEST_DATABASE || 'nextorm_test',
      },
    });

    // Clean up test collection
    const connection = getConnection();
    const db = await connection.getDatabase();
    await db.collection('test_users').deleteMany({});
  });

  it('should create a record', async () => {
    class TestUser extends Model {
      static collection = 'test_users';
      static fields = {
        name: Field.string().required(),
        email: Field.string().required().email(),
      };
    }

    registerModel(TestUser);

    const result = await postModelServerAction('TestUser', {
      data: {
        name: 'John Doe',
        email: 'john@example.com',
      },
    });

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.length).toBeGreaterThan(0);
  });

  it('should get records', async () => {
    class TestUser extends Model {
      static collection = 'test_users';
      static fields = {
        name: Field.string().required(),
      };
    }

    registerModel(TestUser);

    // Create a record first
    await postModelServerAction('TestUser', {
      data: { name: 'John Doe' },
    });

    // Get records
    const result = await getModelServerAction('TestUser', {
      query: {
        pagination: { page: 1, pageSize: 10 },
      },
    });

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data)).toBe(true);
  });
});

