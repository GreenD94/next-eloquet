import { readdir, stat } from 'fs/promises';
import { join, extname } from 'path';
import { Seeder } from './seeder';
import { SeederTracker } from './seeder-tracker';
import { SeederFile, SeederResult } from '../types/seeder.types';

/**
 * Seeder runner - runs seeders in numeric order
 */
export class SeederRunner {
  /**
   * Parse seeder filename to extract timestamp and name
   */
  private static parseSeederFile(filename: string): SeederFile | null {
    // Expected format: YYYYMMDDHHMMSS_SeederName.ts
    const match = filename.match(/^(\d{14})_(.+)\.(ts|js)$/);
    if (!match) {
      return null;
    }

    return {
      filename,
      path: '', // Will be set later
      timestamp: match[1],
      name: match[2],
    };
  }

  /**
   * Find all seeder files in a directory
   */
  static async findSeederFiles(seedersPath: string): Promise<SeederFile[]> {
    try {
      const files = await readdir(seedersPath);
      const seederFiles: SeederFile[] = [];

      for (const file of files) {
        const filePath = join(seedersPath, file);
        const stats = await stat(filePath);

        if (stats.isFile() && (extname(file) === '.ts' || extname(file) === '.js')) {
          const parsed = this.parseSeederFile(file);
          if (parsed) {
            parsed.path = filePath;
            seederFiles.push(parsed);
          }
        }
      }

      // Sort by timestamp (numeric order)
      seederFiles.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

      return seederFiles;
    } catch (error) {
      console.error(`Error reading seeders directory: ${seedersPath}`, error);
      return [];
    }
  }

  /**
   * Load and instantiate a seeder class from a file
   */
  private static async loadSeeder(file: SeederFile): Promise<Seeder | null> {
    try {
      // Dynamic import of the seeder file
      const module = await import(file.path);
      
      // Find the Seeder class in the module
      const SeederClass = Object.values(module).find(
        (exported: any) => 
          exported && 
          exported.prototype instanceof Seeder &&
          exported.name === file.name
      ) as typeof Seeder | undefined;

      if (!SeederClass) {
        console.warn(`Seeder class ${file.name} not found in ${file.filename}`);
        return null;
      }

      return new SeederClass();
    } catch (error) {
      console.error(`Error loading seeder ${file.filename}:`, error);
      return null;
    }
  }

  /**
   * Run all seeders in order
   */
  static async runSeeders(seedersPath: string): Promise<SeederResult[]> {
    const seederFiles = await this.findSeederFiles(seedersPath);
    const results: SeederResult[] = [];
    const batch = (await SeederTracker.getLatestBatch()) + 1;

    for (const seederFile of seederFiles) {
      // Check if seeder has already run
      const hasRun = await SeederTracker.hasRun(seederFile.name);
      if (hasRun) {
        console.log(`⏭️  Seeder ${seederFile.name} already run, skipping...`);
        results.push({
          name: seederFile.name,
          success: true,
          recordsCreated: 0,
        });
        continue;
      }

      // Load and run seeder
      console.log(`🌱 Running seeder: ${seederFile.name}...`);
      const seeder = await this.loadSeeder(seederFile);

      if (!seeder) {
        results.push({
          name: seederFile.name,
          success: false,
          error: 'Failed to load seeder class',
        });
        continue;
      }

      try {
        const result = await seeder.run();
        
        // Record that seeder has run
        await SeederTracker.recordRun(seederFile.name, batch);

        results.push({
          ...result,
          name: seederFile.name,
        });

        if (result.success) {
          console.log(`✅ Seeder ${seederFile.name} completed successfully`);
        } else {
          console.error(`❌ Seeder ${seederFile.name} failed: ${result.error}`);
        }
      } catch (error: any) {
        console.error(`❌ Error running seeder ${seederFile.name}:`, error);
        results.push({
          name: seederFile.name,
          success: false,
          error: error.message || 'Unknown error',
        });
      }
    }

    return results;
  }

  /**
   * Run a specific seeder by name
   */
  static async runSeeder(seedersPath: string, seederName: string): Promise<SeederResult> {
    const seederFiles = await this.findSeederFiles(seedersPath);
    const seederFile = seederFiles.find(f => f.name === seederName);

    if (!seederFile) {
      return {
        name: seederName,
        success: false,
        error: `Seeder ${seederName} not found`,
      };
    }

    const seeder = await this.loadSeeder(seederFile);
    if (!seeder) {
      return {
        name: seederName,
        success: false,
        error: 'Failed to load seeder class',
      };
    }

    const batch = (await SeederTracker.getLatestBatch()) + 1;
    const result = await seeder.run();
    await SeederTracker.recordRun(seederName, batch);

    return {
      ...result,
      name: seederName,
    };
  }
}

