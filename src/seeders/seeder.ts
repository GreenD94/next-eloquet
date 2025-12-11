import { getConnection } from '../orm/connection';
import { SeederResult } from '../types/seeder.types';

/**
 * Base Seeder class
 * Seeders should extend this class and implement the run() method
 */
export abstract class Seeder {
  /**
   * Seeder name (derived from class name)
   */
  get name(): string {
    return this.constructor.name;
  }

  /**
   * Run the seeder
   * Must be implemented by subclasses
   */
  abstract run(): Promise<SeederResult>;

  /**
   * Helper method to create a record
   */
  protected async createRecord<T>(
    collection: string,
    data: Partial<T>
  ): Promise<string> {
    const connection = getConnection();
    const db = await connection.getDatabase();
    const result = await db.collection(collection).insertOne(data as any);
    return result.insertedId.toString();
  }

  /**
   * Helper method to create multiple records
   */
  protected async createRecords<T>(
    collection: string,
    dataArray: Partial<T>[]
  ): Promise<string[]> {
    const connection = getConnection();
    const db = await connection.getDatabase();
    const result = await db.collection(collection).insertMany(dataArray as any[]);
    return Object.values(result.insertedIds).map(id => id.toString());
  }

  /**
   * Helper method to check if a record exists
   */
  protected async recordExists(
    collection: string,
    filter: Record<string, any>
  ): Promise<boolean> {
    const connection = getConnection();
    const db = await connection.getDatabase();
    const count = await db.collection(collection).countDocuments(filter);
    return count > 0;
  }
}

