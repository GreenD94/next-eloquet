/**
 * Validation hook - validates and transforms field value
 */
export type ValidationHook = (
  value: any,
  field: string,
  model: any
) => any | Promise<any>;

/**
 * Before hook - runs before database operation
 */
export type BeforeHook = (
  data: any,
  context?: {
    operation: 'create' | 'update' | 'delete';
    query?: any;
    model?: any;
  }
) => any | Promise<any>;

/**
 * After hook - runs after database operation
 */
export type AfterHook = (
  results: any[],
  context?: {
    operation: 'find' | 'create' | 'update' | 'delete';
    query?: any;
    model?: any;
  }
) => any[] | Promise<any[]>;

/**
 * Transform hook - transforms data before returning to client
 */
export type TransformHook = (
  results: any[],
  context?: {
    operation: 'find' | 'create' | 'update';
    model?: any;
  }
) => any[] | Promise<any[]>;

