import { FieldDefinition } from '../orm/field-builder';
import { ValidationHook, BeforeHook, AfterHook, TransformHook } from '../hooks/types';

/**
 * Model field definitions
 */
export type ModelFields = Record<string, FieldDefinition>;

/**
 * Model configuration
 */
export interface ModelConfig {
  collection: string;
  fields: ModelFields;
  validationHooks?: Record<string, ValidationHook>;
  beforeHooks?: {
    create?: BeforeHook;
    update?: BeforeHook;
    delete?: BeforeHook;
  };
  afterHooks?: {
    find?: AfterHook;
    create?: AfterHook;
    update?: AfterHook;
    delete?: AfterHook;
  };
  transformHooks?: {
    find?: TransformHook;
    create?: TransformHook;
    update?: TransformHook;
  };
}

/**
 * Model metadata
 */
export interface ModelMetadata {
  name: string;
  collection: string;
  fields: ModelFields;
  config: ModelConfig;
}

