import { Model } from '../orm/model';
import { modelRegistry } from '../orm/registry';
import { QueryConfig, WhereClause } from '../types/query.types';
import { ActionResult, QueryResponse } from '../types/response.types';
import { getConnection } from '../orm/connection';
import { buildMongoFilter, toApiResponseArray } from '../utils/mongodb';
import { ObjectId } from 'mongodb';

/**
 * Generate CRUD server actions for a model
 */
export class CRUDGenerator {
  /**
   * Generate get action for a model
   */
  static async generateGetAction<T extends Model>(
    ModelClass: typeof Model,
    params: { query?: QueryConfig }
  ): Promise<QueryResponse<T>> {
    try {
      const modelClass = ModelClass as any;
      const collection = modelClass.collection;

      if (!collection) {
        return {
          success: false,
          data: [],
          error: `Collection not defined for model ${ModelClass.name}`,
        };
      }

      const query = params.query || {};
      const whereClauses = query.where || [];
      const pagination = query.pagination;
      const sort = query.sort;

      // Build MongoDB filter
      const filter = whereClauses.length > 0 ? buildMongoFilter(whereClauses) : {};

      // Get database
      const connection = getConnection();
      const db = await connection.getDatabase();

      // Get total count if pagination is requested
      let total: number | undefined;
      if (pagination) {
        total = await db.collection(collection).countDocuments(filter);
      }

      // Build find options
      const findOptions: any = {};
      if (sort) {
        findOptions.sort = {
          [sort.field]: sort.direction === 'asc' ? 1 : -1,
        };
      }

      if (pagination) {
        findOptions.skip = (pagination.page - 1) * pagination.pageSize;
        findOptions.limit = pagination.pageSize;
      }

      // Execute query
      const cursor = db.collection(collection).find(filter, findOptions);
      let results = await cursor.toArray();

      // Run after hooks
      if (modelClass.afterHooks?.find) {
        results = await modelClass.afterHooks.find(results, {
          operation: 'find',
          query: filter,
          model: modelClass,
        });
      }

      // Run transform hooks
      if (modelClass.transformHooks?.find) {
        results = await modelClass.transformHooks.find(results, {
          operation: 'find',
          model: modelClass,
        });
      }

      // Convert to API response format
      const data = toApiResponseArray(results) as T[];

      // Build pagination result
      const paginationResult = pagination && total !== undefined
        ? {
            page: pagination.page,
            pageSize: pagination.pageSize,
            total,
            totalPages: Math.ceil(total / pagination.pageSize),
          }
        : undefined;

      return {
        success: true,
        data,
        pagination: paginationResult,
      };
    } catch (error: any) {
      return {
        success: false,
        data: [],
        error: error.message || 'Failed to fetch data',
      };
    }
  }

  /**
   * Generate post (create) action for a model
   */
  static async generatePostAction<T extends Model>(
    ModelClass: typeof Model,
    params: { data: Partial<T> }
  ): Promise<ActionResult<T>> {
    try {
      const created = await ModelClass.create<T>(params.data);
      return {
        success: true,
        data: created,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to create record',
      };
    }
  }

  /**
   * Generate update action for a model
   */
  static async generateUpdateAction<T extends Model>(
    ModelClass: typeof Model,
    params: { query: QueryConfig; data: Partial<T> }
  ): Promise<ActionResult<T>> {
    try {
      const modelClass = ModelClass as any;
      const collection = modelClass.collection;

      if (!collection) {
        return {
          success: false,
          error: `Collection not defined for model ${ModelClass.name}`,
        };
      }

      const whereClauses = params.query.where || [];
      if (whereClauses.length === 0) {
        return {
          success: false,
          error: 'Update query must include where clauses',
        };
      }

      // Build MongoDB filter
      const filter = buildMongoFilter(whereClauses);

      // Run before hooks
      let processedData = { ...params.data };
      if (modelClass.beforeHooks?.update) {
        processedData = await modelClass.beforeHooks.update(processedData, {
          operation: 'update',
          query: filter,
          model: modelClass,
        });
      }

      // Add updated timestamp
      processedData.updatedAt = new Date();

      // Update in database
      const connection = getConnection();
      const db = await connection.getDatabase();
      const result = await db.collection(collection).updateMany(filter, {
        $set: processedData as any,
      });

      if (result.matchedCount === 0) {
        return {
          success: false,
          error: 'No records found to update',
        };
      }

      // Fetch updated documents
      const cursor = db.collection(collection).find(filter);
      let results = await cursor.toArray();

      // Run after hooks
      if (modelClass.afterHooks?.update) {
        results = await modelClass.afterHooks.update(results, {
          operation: 'update',
          query: filter,
          model: modelClass,
        });
      }

      // Run transform hooks
      if (modelClass.transformHooks?.update) {
        results = await modelClass.transformHooks.update(results, {
          operation: 'update',
          model: modelClass,
        });
      }

      const data = toApiResponseArray(results) as T[];

      return {
        success: true,
        data,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to update records',
      };
    }
  }

  /**
   * Generate delete action for a model
   */
  static async generateDeleteAction(
    ModelClass: typeof Model,
    params: { query: QueryConfig }
  ): Promise<ActionResult> {
    try {
      const modelClass = ModelClass as any;
      const collection = modelClass.collection;

      if (!collection) {
        return {
          success: false,
          error: `Collection not defined for model ${ModelClass.name}`,
        };
      }

      const whereClauses = params.query.where || [];
      if (whereClauses.length === 0) {
        return {
          success: false,
          error: 'Delete query must include where clauses',
        };
      }

      // Build MongoDB filter
      const filter = buildMongoFilter(whereClauses);

      // Fetch documents to delete (for after hooks)
      const connection = getConnection();
      const db = await connection.getDatabase();
      const cursor = db.collection(collection).find(filter);
      const toDelete = await cursor.toArray();

      // Run before hooks
      if (modelClass.beforeHooks?.delete) {
        for (const doc of toDelete) {
          await modelClass.beforeHooks.delete(doc, {
            operation: 'delete',
            query: filter,
            model: modelClass,
          });
        }
      }

      // Delete from database
      const result = await db.collection(collection).deleteMany(filter);

      if (result.deletedCount === 0) {
        return {
          success: false,
          error: 'No records found to delete',
        };
      }

      // Run after hooks
      if (modelClass.afterHooks?.delete) {
        await modelClass.afterHooks.delete(toDelete, {
          operation: 'delete',
          query: filter,
          model: modelClass,
        });
      }

      return {
        success: true,
        data: [],
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Failed to delete records',
      };
    }
  }
}

