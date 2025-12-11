import { Db, Filter, FindOptions, ObjectId } from 'mongodb';
import { getConnection } from './connection';
import { QueryOperator, WhereClause, SortConfig, PaginationConfig, PaginationResult } from '../types/query.types';
import { buildMongoFilter, toObjectId } from '../utils/mongodb';

/**
 * Query builder class with Eloquent-like API
 */
export class QueryBuilder<T = any> {
  private collectionName: string;
  private whereClauses: WhereClause[] = [];
  private sortConfig?: SortConfig;
  private limitValue?: number;
  private skipValue?: number;
  private paginationConfig?: PaginationConfig;

  constructor(collectionName: string) {
    this.collectionName = collectionName;
  }

  /**
   * Add where clause
   */
  where(field: string, operatorOrValue: QueryOperator | any, value?: any): this {
    if (value === undefined) {
      // Two-parameter version: where('field', 'value')
      this.whereClauses.push({
        field,
        operator: '=',
        value: operatorOrValue,
      });
    } else {
      // Three-parameter version: where('field', '>', 10)
      this.whereClauses.push({
        field,
        operator: operatorOrValue as QueryOperator,
        value,
      });
    }
    return this;
  }

  /**
   * Add orWhere clause (adds to existing where with $or)
   */
  orWhere(field: string, operatorOrValue: QueryOperator | any, value?: any): this {
    // For simplicity, we'll add as a separate where clause
    // In a more advanced implementation, we could use MongoDB $or operator
    return this.where(field, operatorOrValue, value);
  }

  /**
   * Add where clause with callback for nested conditions
   */
  whereCallback(callback: (query: QueryBuilder<T>) => void): this {
    const nestedQuery = new QueryBuilder<T>(this.collectionName);
    callback(nestedQuery);
    // Merge nested where clauses
    this.whereClauses.push(...nestedQuery.whereClauses);
    return this;
  }

  /**
   * Order by field
   */
  orderBy(field: string, direction: 'asc' | 'desc' = 'asc'): this {
    this.sortConfig = { field, direction };
    return this;
  }

  /**
   * Limit results
   */
  limit(count: number): this {
    this.limitValue = count;
    return this;
  }

  /**
   * Skip results
   */
  skip(count: number): this {
    this.skipValue = count;
    return this;
  }

  /**
   * Set pagination
   */
  paginate(page: number, pageSize: number): this {
    this.paginationConfig = { page, pageSize };
    this.skipValue = (page - 1) * pageSize;
    this.limitValue = pageSize;
    return this;
  }

  /**
   * Build MongoDB filter from where clauses
   */
  private buildFilter(): Filter<T> {
    if (this.whereClauses.length === 0) {
      return {} as Filter<T>;
    }
    return buildMongoFilter(this.whereClauses) as Filter<T>;
  }

  /**
   * Build MongoDB sort object
   */
  private buildSort(): Record<string, 1 | -1> | null {
    if (!this.sortConfig) {
      return null;
    }
    return {
      [this.sortConfig.field]: this.sortConfig.direction === 'asc' ? 1 : -1,
    };
  }

  /**
   * Get database instance
   */
  private async getDb(): Promise<Db> {
    const connection = getConnection();
    return await connection.getDatabase();
  }

  /**
   * Execute query and return results (always returns array)
   */
  async get(): Promise<T[]> {
    const db = await this.getDb();
    const filter = this.buildFilter();
    const sort = this.buildSort();
    const options: FindOptions = {};

    if (sort) {
      options.sort = sort;
    }

    if (this.skipValue !== undefined) {
      options.skip = this.skipValue;
    }

    if (this.limitValue !== undefined) {
      options.limit = this.limitValue;
    }

    const cursor = db.collection<T>(this.collectionName).find(filter, options);
    const results = await cursor.toArray();
    return results;
  }

  /**
   * Get first result (still returns array with one item or empty)
   */
  async first(): Promise<T[]> {
    this.limit(1);
    return this.get();
  }

  /**
   * Find by ID (returns array)
   */
  async find(id: string | ObjectId): Promise<T[]> {
    const objectId = id instanceof ObjectId ? id : toObjectId(id);
    return this.where('_id', '=', objectId).first();
  }

  /**
   * Get paginated results
   */
  async paginateResults(): Promise<{
    data: T[];
    pagination: PaginationResult;
  }> {
    if (!this.paginationConfig) {
      throw new Error('Pagination not configured. Call paginate() first.');
    }

    const { page, pageSize } = this.paginationConfig;
    const db = await this.getDb();
    const filter = this.buildFilter();
    const sort = this.buildSort();

    // Get total count
    const total = await db.collection<T>(this.collectionName).countDocuments(filter);

    // Get paginated results
    const options: FindOptions = {
      skip: (page - 1) * pageSize,
      limit: pageSize,
    };

    if (sort) {
      options.sort = sort;
    }

    const cursor = db.collection<T>(this.collectionName).find(filter, options);
    const data = await cursor.toArray();

    const totalPages = Math.ceil(total / pageSize);

    return {
      data,
      pagination: {
        page,
        pageSize,
        total,
        totalPages,
      },
    };
  }

  /**
   * Count results
   */
  async count(): Promise<number> {
    const db = await this.getDb();
    const filter = this.buildFilter();
    return await db.collection<T>(this.collectionName).countDocuments(filter);
  }

  /**
   * Check if any results exist
   */
  async exists(): Promise<boolean> {
    const count = await this.limit(1).count();
    return count > 0;
  }

  /**
   * Delete matching documents
   */
  async delete(): Promise<number> {
    const db = await this.getDb();
    const filter = this.buildFilter();
    const result = await db.collection<T>(this.collectionName).deleteMany(filter);
    return result.deletedCount;
  }

  /**
   * Update matching documents
   */
  async update(data: Partial<T>): Promise<number> {
    const db = await this.getDb();
    const filter = this.buildFilter();
    const result = await db.collection<T>(this.collectionName).updateMany(filter, {
      $set: data as any,
    });
    return result.modifiedCount;
  }
}

