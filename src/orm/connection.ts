import { MongoClient, Db, MongoClientOptions } from 'mongodb';

/**
 * Connection configuration
 */
export interface ConnectionConfig {
  uri: string;
  database: string;
  options?: MongoClientOptions;
}

/**
 * Connection manager for MongoDB
 */
export class Connection {
  private static instance: Connection;
  private client: MongoClient | null = null;
  private clientPromise: Promise<MongoClient> | null = null;
  private config: ConnectionConfig | null = null;
  private db: Db | null = null;

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): Connection {
    if (!Connection.instance) {
      Connection.instance = new Connection();
    }
    return Connection.instance;
  }

  /**
   * Initialize connection
   */
  async initialize(config: ConnectionConfig): Promise<void> {
    this.config = config;

    if (!this.clientPromise) {
      this.client = new MongoClient(config.uri, config.options || {});
      this.clientPromise = this.client.connect();
    }

    await this.clientPromise;
    this.db = this.client!.db(config.database);
  }

  /**
   * Get database instance
   */
  async getDatabase(): Promise<Db> {
    if (!this.db) {
      if (!this.config) {
        throw new Error('Connection not initialized. Call initialize() first.');
      }
      await this.initialize(this.config);
    }
    return this.db!;
  }

  /**
   * Get client instance
   */
  async getClient(): Promise<MongoClient> {
    if (!this.clientPromise) {
      if (!this.config) {
        throw new Error('Connection not initialized. Call initialize() first.');
      }
      await this.initialize(this.config);
    }
    return this.clientPromise;
  }

  /**
   * Close connection
   */
  async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.clientPromise = null;
      this.db = null;
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.client !== null && this.db !== null;
  }
}

/**
 * Get connection instance
 */
export function getConnection(): Connection {
  return Connection.getInstance();
}

