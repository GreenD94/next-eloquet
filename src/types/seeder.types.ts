/**
 * Seeder metadata stored in database
 */
export interface SeederRecord {
  name: string;
  batch: number;
  runAt: Date;
}

/**
 * Seeder file information
 */
export interface SeederFile {
  filename: string;
  path: string;
  timestamp: string;
  name: string;
}

/**
 * Seeder run result
 */
export interface SeederResult {
  name: string;
  success: boolean;
  error?: string;
  recordsCreated?: number;
}

