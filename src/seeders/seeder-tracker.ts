import { getConnection } from '../orm/connection';
import { SeederRecord } from '../types/seeder.types';

/**
 * Seeder tracker - tracks which seeders have been run
 */
export class SeederTracker {
  private static readonly COLLECTION_NAME = '_seeders';

  /**
   * Check if a seeder has already been run
   */
  static async hasRun(seederName: string): Promise<boolean> {
    const connection = getConnection();
    const db = await connection.getDatabase();
    const count = await db.collection(this.COLLECTION_NAME).countDocuments({
      name: seederName,
    });
    return count > 0;
  }

  /**
   * Get the latest batch number
   */
  static async getLatestBatch(): Promise<number> {
    const connection = getConnection();
    const db = await connection.getDatabase();
    const latest = await db.collection(this.COLLECTION_NAME)
      .findOne({}, { sort: { batch: -1 } });
    return latest ? latest.batch : 0;
  }

  /**
   * Record that a seeder has been run
   */
  static async recordRun(seederName: string, batch: number): Promise<void> {
    const connection = getConnection();
    const db = await connection.getDatabase();
    await db.collection(this.COLLECTION_NAME).insertOne({
      name: seederName,
      batch,
      runAt: new Date(),
    });
  }

  /**
   * Get all run seeders
   */
  static async getAllRun(): Promise<SeederRecord[]> {
    const connection = getConnection();
    const db = await connection.getDatabase();
    const seeders = await db.collection<SeederRecord>(this.COLLECTION_NAME)
      .find({})
      .sort({ batch: 1, runAt: 1 })
      .toArray();
    return seeders;
  }

  /**
   * Clear all seeder records (useful for testing)
   */
  static async clear(): Promise<void> {
    const connection = getConnection();
    const db = await connection.getDatabase();
    await db.collection(this.COLLECTION_NAME).deleteMany({});
  }
}

