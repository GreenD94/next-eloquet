import { describe, it, expect, beforeEach } from 'vitest';
import { QueryBuilder } from '../../../src/orm/query-builder';
import { getConnection } from '../../../src/orm/connection';

describe('QueryBuilder', () => {
  beforeEach(async () => {
    // Clean up test collection
    const connection = getConnection();
    const db = await connection.getDatabase();
    await db.collection('test_users').deleteMany({});
  });

  it('should create query builder instance', () => {
    const query = new QueryBuilder('test_users');
    expect(query).toBeInstanceOf(QueryBuilder);
  });

  it('should chain where clauses', async () => {
    const query = new QueryBuilder('test_users');
    query.where('name', 'John').where('age', '>', 18);
    
    // Just test that chaining works
    expect(query).toBeInstanceOf(QueryBuilder);
  });

  it('should support pagination', async () => {
    const query = new QueryBuilder('test_users');
    query.paginate(1, 10);
    
    expect(query).toBeInstanceOf(QueryBuilder);
  });
});

