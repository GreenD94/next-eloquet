import { Model } from './model';
import { ModelMetadata } from '../types/model.types';

/**
 * Model registry to store all registered models
 */
class ModelRegistry {
  private models: Map<string, typeof Model> = new Map();
  private metadata: Map<string, ModelMetadata> = new Map();

  /**
   * Register a model
   */
  register(modelClass: typeof Model): void {
    const modelName = modelClass.name;
    this.models.set(modelName, modelClass);

    // Extract metadata
    const metadata: ModelMetadata = {
      name: modelName,
      collection: (modelClass as any).collection || modelName.toLowerCase() + 's',
      fields: (modelClass as any).fields || {},
      config: {
        collection: (modelClass as any).collection || modelName.toLowerCase() + 's',
        fields: (modelClass as any).fields || {},
        validationHooks: (modelClass as any).validationHooks,
        beforeHooks: (modelClass as any).beforeHooks,
        afterHooks: (modelClass as any).afterHooks,
        transformHooks: (modelClass as any).transformHooks,
      },
    };

    this.metadata.set(modelName, metadata);
  }

  /**
   * Get model by name
   */
  get(modelName: string): typeof Model | undefined {
    return this.models.get(modelName);
  }

  /**
   * Get all registered models
   */
  getAll(): typeof Model[] {
    return Array.from(this.models.values());
  }

  /**
   * Get model metadata
   */
  getMetadata(modelName: string): ModelMetadata | undefined {
    return this.metadata.get(modelName);
  }

  /**
   * Get all model metadata
   */
  getAllMetadata(): ModelMetadata[] {
    return Array.from(this.metadata.values());
  }

  /**
   * Check if model is registered
   */
  has(modelName: string): boolean {
    return this.models.has(modelName);
  }

  /**
   * Clear all models (useful for testing)
   */
  clear(): void {
    this.models.clear();
    this.metadata.clear();
  }
}

/**
 * Global model registry instance
 */
export const modelRegistry = new ModelRegistry();

/**
 * Register a model
 */
export function registerModel(modelClass: typeof Model): void {
  modelRegistry.register(modelClass);
}

