import { beforeAll, afterAll, beforeEach } from 'vitest';
import { initializeORM, getConnection } from '../src';
import { registerTestModels } from './models';

const TEST_DB = 'nextorm_test';

/**
 * Test setup - initialize connection to test database
 */
beforeAll(async () => {
  // Initialize ORM with test models
  await initializeORM({
    connection: {
      uri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
      database: TEST_DB,
    },
    models: registerTestModels,
  });
});

/**
 * Clean collections before each test
 */
beforeEach(async () => {
  const connection = getConnection();
  const db = await connection.getDatabase();
  
  // Clean all test collections
  await db.collection('users').deleteMany({});
  await db.collection('magazines').deleteMany({});
  await db.collection('subscriptions').deleteMany({});
  await db.collection('_seeders').deleteMany({});
});

/**
 * Test teardown - close connection
 */
afterAll(async () => {
  const connection = getConnection();
  await connection.close();
});
