import { describe, it, expect, beforeEach } from 'vitest';
import { Model, Field, registerModel } from '../../../src/orm';
import { getConnection } from '../../../src/orm/connection';

describe('Model', () => {
  beforeEach(async () => {
    // Clean up test collection
    const connection = getConnection();
    const db = await connection.getDatabase();
    await db.collection('test_users').deleteMany({});
  });

  it('should define a model with fields', () => {
    class TestUser extends Model {
      static collection = 'test_users';
      static fields = {
        name: Field.string().required(),
        email: Field.string().required().email(),
        age: Field.number().optional(),
      };
    }

    expect(TestUser.collection).toBe('test_users');
    expect(TestUser.fields).toBeDefined();
  });

  it('should register a model', () => {
    class TestUser extends Model {
      static collection = 'test_users';
      static fields = {
        name: Field.string().required(),
      };
    }

    registerModel(TestUser);
    // Model should be registered (no error thrown)
    expect(true).toBe(true);
  });
});

