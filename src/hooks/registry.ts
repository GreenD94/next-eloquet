import { ValidationHook, BeforeHook, AfterHook, TransformHook } from './types';
import { Model } from '../orm/model';

/**
 * Hook registry to manage hooks for models
 */
class HookRegistry {
  private validationHooks: Map<string, Record<string, ValidationHook>> = new Map();
  private beforeHooks: Map<string, {
    create?: BeforeHook;
    update?: BeforeHook;
    delete?: BeforeHook;
  }> = new Map();
  private afterHooks: Map<string, {
    find?: AfterHook;
    create?: AfterHook;
    update?: AfterHook;
    delete?: AfterHook;
  }> = new Map();
  private transformHooks: Map<string, {
    find?: TransformHook;
    create?: TransformHook;
    update?: TransformHook;
  }> = new Map();

  /**
   * Register validation hook for a model field
   */
  registerValidationHook(modelName: string, field: string, hook: ValidationHook): void {
    if (!this.validationHooks.has(modelName)) {
      this.validationHooks.set(modelName, {});
    }
    const hooks = this.validationHooks.get(modelName)!;
    hooks[field] = hook;
  }

  /**
   * Register before hook for a model
   */
  registerBeforeHook(
    modelName: string,
    operation: 'create' | 'update' | 'delete',
    hook: BeforeHook
  ): void {
    if (!this.beforeHooks.has(modelName)) {
      this.beforeHooks.set(modelName, {});
    }
    const hooks = this.beforeHooks.get(modelName)!;
    hooks[operation] = hook;
  }

  /**
   * Register after hook for a model
   */
  registerAfterHook(
    modelName: string,
    operation: 'find' | 'create' | 'update' | 'delete',
    hook: AfterHook
  ): void {
    if (!this.afterHooks.has(modelName)) {
      this.afterHooks.set(modelName, {});
    }
    const hooks = this.afterHooks.get(modelName)!;
    hooks[operation] = hook;
  }

  /**
   * Register transform hook for a model
   */
  registerTransformHook(
    modelName: string,
    operation: 'find' | 'create' | 'update',
    hook: TransformHook
  ): void {
    if (!this.transformHooks.has(modelName)) {
      this.transformHooks.set(modelName, {});
    }
    const hooks = this.transformHooks.get(modelName)!;
    hooks[operation] = hook;
  }

  /**
   * Get validation hooks for a model
   */
  getValidationHooks(modelName: string): Record<string, ValidationHook> | undefined {
    return this.validationHooks.get(modelName);
  }

  /**
   * Get before hooks for a model
   */
  getBeforeHooks(modelName: string): {
    create?: BeforeHook;
    update?: BeforeHook;
    delete?: BeforeHook;
  } | undefined {
    return this.beforeHooks.get(modelName);
  }

  /**
   * Get after hooks for a model
   */
  getAfterHooks(modelName: string): {
    find?: AfterHook;
    create?: AfterHook;
    update?: AfterHook;
    delete?: AfterHook;
  } | undefined {
    return this.afterHooks.get(modelName);
  }

  /**
   * Get transform hooks for a model
   */
  getTransformHooks(modelName: string): {
    find?: TransformHook;
    create?: TransformHook;
    update?: TransformHook;
  } | undefined {
    return this.transformHooks.get(modelName);
  }

  /**
   * Clear all hooks (useful for testing)
   */
  clear(): void {
    this.validationHooks.clear();
    this.beforeHooks.clear();
    this.afterHooks.clear();
    this.transformHooks.clear();
  }
}

/**
 * Global hook registry instance
 */
export const hookRegistry = new HookRegistry();

