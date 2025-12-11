import { QueryBuilder } from './query-builder';
import { ObjectId } from 'mongodb';
import { getConnection } from './connection';
import { ModelFields, ModelConfig } from '../types/model.types';
import { FieldDefinition } from './field-builder';
import { registerModel, modelRegistry } from './registry';
import { toApiResponse, toApiResponseArray } from '../utils/mongodb';
import { ValidationHook, BeforeHook, AfterHook, TransformHook } from '../hooks/types';

/**
 * Base Model class
 */
export abstract class Model {
  // Static properties to be defined in subclasses
  static collection: string;
  static fields: ModelFields = {};
  static validationHooks?: Record<string, ValidationHook>;
  static beforeHooks?: {
    create?: BeforeHook;
    update?: BeforeHook;
    delete?: BeforeHook;
  };
  static afterHooks?: {
    find?: AfterHook;
    create?: AfterHook;
    update?: AfterHook;
    delete?: AfterHook;
  };
  static transformHooks?: {
    find?: TransformHook;
    create?: TransformHook;
    update?: TransformHook;
  };

  // Instance properties
  _id?: string | ObjectId;
  [key: string]: any;

  /**
   * Create new query builder instance
   */
  static query<T extends Model>(): QueryBuilder<T> {
    const collection = (this as any).collection;
    if (!collection) {
      throw new Error(`Collection not defined for model ${this.name}`);
    }
    return new QueryBuilder<T>(collection);
  }

  /**
   * Alias for query()
   */
  static where(field: string, operatorOrValue: any, value?: any): QueryBuilder {
    return this.query().where(field, operatorOrValue, value);
  }

  /**
   * Find by ID (returns array)
   */
  static async find<T extends Model>(id: string | ObjectId): Promise<T[]> {
    return this.query<T>().find(id);
  }

  /**
   * Get all records (returns array)
   */
  static async all<T extends Model>(): Promise<T[]> {
    return this.query<T>().get();
  }

  /**
   * Get first record (returns array)
   */
  static async first<T extends Model>(): Promise<T[]> {
    return this.query<T>().first();
  }

  /**
   * Create new instance
   */
  static async create<T extends Model>(data: Partial<T>): Promise<T[]> {
    const modelClass = this as any;
    const collection = modelClass.collection;
    
    if (!collection) {
      throw new Error(`Collection not defined for model ${this.name}`);
    }

    // Run before hooks
    let processedData = { ...data };
    if (modelClass.beforeHooks?.create) {
      processedData = await modelClass.beforeHooks.create(processedData, {
        operation: 'create',
        model: modelClass,
      });
    }

    // Validate fields
    await this.validateFields(processedData);

    // Add timestamps
    if (!processedData.createdAt) {
      processedData.createdAt = new Date();
    }
    if (!processedData.updatedAt) {
      processedData.updatedAt = new Date();
    }

    // Insert into database
    const connection = getConnection();
    const db = await connection.getDatabase();
    const result = await db.collection(collection).insertOne(processedData);

    // Fetch created document
    const created = await db.collection(collection).findOne({ _id: result.insertedId });
    const createdArray = created ? [created] : [];

    // Run after hooks
    let results = createdArray;
    if (modelClass.afterHooks?.create) {
      results = await modelClass.afterHooks.create(results, {
        operation: 'create',
        model: modelClass,
      });
    }

    // Run transform hooks
    if (modelClass.transformHooks?.create) {
      results = await modelClass.transformHooks.create(results, {
        operation: 'create',
        model: modelClass,
      });
    }

    return toApiResponseArray(results) as T[];
  }

  /**
   * Validate fields using field definitions
   */
  private static async validateFields(data: any): Promise<void> {
    const modelClass = this as any;
    const fields = modelClass.fields || {};

    for (const [fieldName, fieldDef] of Object.entries(fields)) {
      const definition = fieldDef as FieldDefinition;
      const value = data[fieldName];

      // Check required
      if (definition.required && (value === undefined || value === null || value === '')) {
        throw new Error(`Field ${fieldName} is required`);
      }

      // Run validation hook if exists
      if (value !== undefined && value !== null && modelClass.validationHooks?.[fieldName]) {
        try {
          data[fieldName] = await modelClass.validationHooks[fieldName](value, fieldName, modelClass);
        } catch (error: any) {
          throw new Error(`Validation failed for field ${fieldName}: ${error.message}`);
        }
      }

      // Validate with Zod schema if exists
      if (definition.validation && value !== undefined && value !== null) {
        try {
          definition.validation.parse(value);
        } catch (error: any) {
          throw new Error(`Validation failed for field ${fieldName}: ${error.message}`);
        }
      }
    }
  }

  /**
   * Save instance (create or update)
   */
  async save(): Promise<this> {
    const modelClass = this.constructor as typeof Model;
    const collection = (modelClass as any).collection;

    if (!collection) {
      throw new Error(`Collection not defined for model ${modelClass.name}`);
    }

    const data = { ...this };
    delete data._id; // Remove _id for create

    if (this._id) {
      // Update existing
      return this.update();
    } else {
      // Create new
      const created = await modelClass.create(data);
      if (created.length > 0) {
        Object.assign(this, created[0]);
      }
      return this;
    }
  }

  /**
   * Update instance
   */
  async update(data?: Partial<this>): Promise<this> {
    if (!this._id) {
      throw new Error('Cannot update model without _id');
    }

    const modelClass = this.constructor as typeof Model;
    const collection = (modelClass as any).collection;

    const updateData = data || this;
    delete updateData._id; // Don't update _id

    // Run before hooks
    let processedData = { ...updateData };
    if ((modelClass as any).beforeHooks?.update) {
      processedData = await (modelClass as any).beforeHooks.update(processedData, {
        operation: 'update',
        query: { _id: this._id },
        model: modelClass,
      });
    }

    // Add updated timestamp
    processedData.updatedAt = new Date();

    // Update in database
    const connection = getConnection();
    const db = await connection.getDatabase();
    await db.collection(collection).updateOne(
      { _id: this._id instanceof ObjectId ? this._id : new ObjectId(this._id as string) },
      { $set: processedData }
    );

    // Fetch updated document
    const updated = await db.collection(collection).findOne({
      _id: this._id instanceof ObjectId ? this._id : new ObjectId(this._id as string),
    });

    if (updated) {
      Object.assign(this, updated);
    }

    return this;
  }

  /**
   * Delete instance
   */
  async delete(): Promise<boolean> {
    if (!this._id) {
      throw new Error('Cannot delete model without _id');
    }

    const modelClass = this.constructor as typeof Model;
    const collection = (modelClass as any).collection;

    // Run before hooks
    if ((modelClass as any).beforeHooks?.delete) {
      await (modelClass as any).beforeHooks.delete(this, {
        operation: 'delete',
        query: { _id: this._id },
        model: modelClass,
      });
    }

    // Delete from database
    const connection = getConnection();
    const db = await connection.getDatabase();
    const result = await db.collection(collection).deleteOne({
      _id: this._id instanceof ObjectId ? this._id : new ObjectId(this._id as string),
    });

    // Run after hooks
    if (result.deletedCount > 0 && (modelClass as any).afterHooks?.delete) {
      await (modelClass as any).afterHooks.delete([this], {
        operation: 'delete',
        model: modelClass,
      });
    }

    return result.deletedCount > 0;
  }
}

// Auto-register models when they extend Model
// This is a workaround - in practice, models should explicitly call registerModel()
// But we can add a static initializer
if (typeof Model !== 'undefined') {
  // Models will be registered explicitly via registerModel()
}

