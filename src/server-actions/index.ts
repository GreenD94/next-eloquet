export * from './crud-generator';
export * from './action-registry';
export * from './types';

// Export convenience functions for common use cases
import { modelRegistry } from '../orm/registry';
import { CRUDGenerator } from './crud-generator';
import { GetActionParams, PostActionParams, UpdateActionParams, DeleteActionParams } from './types';

/**
 * Get server action for a model by name
 */
export async function getModelServerAction(
  modelName: string,
  params: GetActionParams
) {
  const ModelClass = modelRegistry.get(modelName);
  if (!ModelClass) {
    throw new Error(`Model ${modelName} not found`);
  }
  return CRUDGenerator.generateGetAction(ModelClass, params);
}

/**
 * Post server action for a model by name
 */
export async function postModelServerAction(
  modelName: string,
  params: PostActionParams
) {
  const ModelClass = modelRegistry.get(modelName);
  if (!ModelClass) {
    throw new Error(`Model ${modelName} not found`);
  }
  return CRUDGenerator.generatePostAction(ModelClass, params);
}

/**
 * Update server action for a model by name
 */
export async function updateModelServerAction(
  modelName: string,
  params: UpdateActionParams
) {
  const ModelClass = modelRegistry.get(modelName);
  if (!ModelClass) {
    throw new Error(`Model ${modelName} not found`);
  }
  return CRUDGenerator.generateUpdateAction(ModelClass, params);
}

/**
 * Delete server action for a model by name
 */
export async function deleteModelServerAction(
  modelName: string,
  params: DeleteActionParams
) {
  const ModelClass = modelRegistry.get(modelName);
  if (!ModelClass) {
    throw new Error(`Model ${modelName} not found`);
  }
  return CRUDGenerator.generateDeleteAction(ModelClass, params);
}

