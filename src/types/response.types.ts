import { PaginationResult } from './query.types';

/**
 * Standard query response (always returns array)
 */
export interface QueryResponse<T> {
  success: boolean;
  data: T[];
  error?: string;
  pagination?: PaginationResult;
}

/**
 * Action result for server actions
 */
export interface ActionResult<T = any> {
  success: boolean;
  data?: T[];
  error?: string;
  [key: string]: any; // Allow additional properties
}

/**
 * Create/Update result
 */
export interface MutationResult<T> {
  success: boolean;
  data?: T[];
  error?: string;
}

