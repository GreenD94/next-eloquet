import { QueryConfig } from '../types/query.types';
import { ActionResult } from '../types/response.types';

/**
 * Get action parameters
 */
export interface GetActionParams {
  query?: QueryConfig;
}

/**
 * Post action parameters
 */
export interface PostActionParams<T = any> {
  data: Partial<T>;
}

/**
 * Update action parameters
 */
export interface UpdateActionParams<T = any> {
  query: QueryConfig;
  data: Partial<T>;
}

/**
 * Delete action parameters
 */
export interface DeleteActionParams {
  query: QueryConfig;
}

