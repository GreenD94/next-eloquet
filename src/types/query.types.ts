/**
 * Query operator types
 */
export type QueryOperator = 
  | '=' 
  | '!=' 
  | '>' 
  | '<' 
  | '>=' 
  | '<=' 
  | 'in' 
  | 'notIn' 
  | 'like' 
  | 'exists';

/**
 * Where clause definition
 */
export interface WhereClause {
  field: string;
  operator?: QueryOperator;
  value: any;
}

/**
 * Sort direction
 */
export type SortDirection = 'asc' | 'desc';

/**
 * Sort configuration
 */
export interface SortConfig {
  field: string;
  direction: SortDirection;
}

/**
 * Pagination configuration
 */
export interface PaginationConfig {
  page: number;
  pageSize: number;
}

/**
 * Query configuration for server actions
 */
export interface QueryConfig {
  where?: WhereClause[];
  pagination?: PaginationConfig;
  sort?: SortConfig;
  include?: string[]; // For future relations support
}

/**
 * Pagination result
 */
export interface PaginationResult {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

