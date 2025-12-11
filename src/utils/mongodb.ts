import { ObjectId } from 'mongodb';

/**
 * Convert string ID to MongoDB ObjectId
 */
export function toObjectId(id: string | ObjectId): ObjectId {
  if (id instanceof ObjectId) {
    return id;
  }
  if (typeof id === 'string' && ObjectId.isValid(id)) {
    return new ObjectId(id);
  }
  throw new Error(`Invalid ObjectId: ${id}`);
}

/**
 * Convert MongoDB document to API response format
 */
export function toApiResponse<T extends { _id?: ObjectId | string }>(
  doc: T
): T & { _id: string } {
  if (!doc) {
    throw new Error('Document is null or undefined');
  }

  const { _id, ...rest } = doc;
  return {
    ...rest,
    _id: _id ? (_id instanceof ObjectId ? _id.toString() : String(_id)) : '',
  } as T & { _id: string };
}

/**
 * Convert array of MongoDB documents to API response format
 */
export function toApiResponseArray<T extends { _id?: ObjectId | string }>(
  docs: T[]
): (T & { _id: string })[] {
  return docs.map(toApiResponse);
}

/**
 * Build MongoDB filter from where clauses
 */
export function buildMongoFilter(whereClauses: Array<{
  field: string;
  operator?: string;
  value: any;
}>): Record<string, any> {
  const filter: Record<string, any> = {};

  for (const clause of whereClauses) {
    const { field, operator = '=', value } = clause;

    switch (operator) {
      case '=':
        // Handle _id field specially
        if (field === '_id' || field === 'id') {
          filter._id = toObjectId(value);
        } else {
          filter[field] = value;
        }
        break;
      case '!=':
        if (field === '_id' || field === 'id') {
          filter._id = { $ne: toObjectId(value) };
        } else {
          filter[field] = { $ne: value };
        }
        break;
      case '>':
        filter[field] = { $gt: value };
        break;
      case '>=':
        filter[field] = { $gte: value };
        break;
      case '<':
        filter[field] = { $lt: value };
        break;
      case '<=':
        filter[field] = { $lte: value };
        break;
      case 'in':
        filter[field] = { $in: Array.isArray(value) ? value : [value] };
        break;
      case 'notIn':
        filter[field] = { $nin: Array.isArray(value) ? value : [value] };
        break;
      case 'like':
        filter[field] = { $regex: value, $options: 'i' };
        break;
      case 'exists':
        filter[field] = { $exists: value };
        break;
      default:
        filter[field] = value;
    }
  }

  return filter;
}

