// Main exports
export * from './orm';
export * from './types';
export * from './hooks';
export * from './server-actions';
export * from './seeders';
export * from './utils/mongodb';

// Initialize function
import { getConnection, ConnectionConfig } from './orm/connection';
import { registerModel, modelRegistry } from './orm/registry';
import { registerActionsForModels } from './server-actions/action-registry';
import { Model } from './orm/model';

/**
 * Initialize NextORM
 */
export async function initializeORM(config: {
  connection: ConnectionConfig;
  models?: () => void; // Function that registers all models
}): Promise<void> {
  // Initialize connection
  const connection = getConnection();
  await connection.initialize(config.connection);

  // Register models if provided
  if (config.models) {
    config.models();
  }

  // Auto-register actions for all models
  registerActionsForModels();
}

/**
 * Re-export for convenience
 */
export { Model, Field, registerModel, modelRegistry } from './orm';
export { Seeder, SeederRunner, SeederTracker } from './seeders';

