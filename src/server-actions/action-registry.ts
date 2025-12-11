import { Model } from '../orm/model';
import { CRUDGenerator } from './crud-generator';
import { GetActionParams, PostActionParams, UpdateActionParams, DeleteActionParams } from './types';
import { QueryResponse, ActionResult } from '../types/response.types';

/**
 * Action registry to store generated server actions
 */
class ActionRegistry {
  private actions: Map<string, {
    get: (params: GetActionParams) => Promise<QueryResponse<any>>;
    post: (params: PostActionParams) => Promise<ActionResult<any>>;
    update: (params: UpdateActionParams) => Promise<ActionResult<any>>;
    delete: (params: DeleteActionParams) => Promise<ActionResult>;
  }> = new Map();

  /**
   * Register actions for a model
   */
  register(modelName: string, ModelClass: typeof Model): void {
    const actions = {
      get: async (params: GetActionParams) => {
        return CRUDGenerator.generateGetAction(ModelClass, params);
      },
      post: async (params: PostActionParams) => {
        return CRUDGenerator.generatePostAction(ModelClass, params);
      },
      update: async (params: UpdateActionParams) => {
        return CRUDGenerator.generateUpdateAction(ModelClass, params);
      },
      delete: async (params: DeleteActionParams) => {
        return CRUDGenerator.generateDeleteAction(ModelClass, params);
      },
    };

    this.actions.set(modelName, actions);
  }

  /**
   * Get actions for a model
   */
  get(modelName: string) {
    return this.actions.get(modelName);
  }

  /**
   * Get all registered actions
   */
  getAll() {
    return Array.from(this.actions.entries());
  }

  /**
   * Check if actions are registered for a model
   */
  has(modelName: string): boolean {
    return this.actions.has(modelName);
  }

  /**
   * Clear all actions (useful for testing)
   */
  clear(): void {
    this.actions.clear();
  }
}

/**
 * Global action registry instance
 */
export const actionRegistry = new ActionRegistry();

/**
 * Generate server action name
 */
export function getServerActionName(modelName: string, operation: 'get' | 'post' | 'update' | 'delete'): string {
  const capitalized = modelName.charAt(0).toUpperCase() + modelName.slice(1);
  return `${operation}${capitalized}ServerAction`;
}

/**
 * Auto-register actions for all registered models
 */
export function registerActionsForModels(): void {
  const models = require('../orm/registry').modelRegistry.getAll();
  for (const ModelClass of models) {
    const modelName = ModelClass.name;
    if (!actionRegistry.has(modelName)) {
      actionRegistry.register(modelName, ModelClass);
    }
  }
}

