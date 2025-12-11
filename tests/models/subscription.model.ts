import { Model, Field } from '../../src';

export class Subscription extends Model {
  static collection = 'subscriptions';
  
  static fields = {
    userId: Field.string().required(),
    magazineId: Field.string().required(),
    status: Field.string().required(), // 'active', 'expired', 'cancelled'
    startDate: Field.date().required(),
    endDate: Field.date().required(),
    createdAt: Field.date().required(),
  };

  // Validation hook for status
  static validationHooks = {
    status: (value: string) => {
      const validStatuses = ['active', 'expired', 'cancelled'];
      if (!validStatuses.includes(value)) {
        throw new Error(`Status must be one of: ${validStatuses.join(', ')}`);
      }
      return value;
    },
  };

  // Before hook to set default dates
  static beforeHooks = {
    create: async (data: any) => {
      if (!data.startDate) {
        data.startDate = new Date();
      }
      if (!data.endDate) {
        // Default to 1 month from start
        const endDate = new Date(data.startDate);
        endDate.setMonth(endDate.getMonth() + 1);
        data.endDate = endDate;
      }
      if (!data.createdAt) {
        data.createdAt = new Date();
      }
      return data;
    },
  };

  // After hook to remove sensitive data (if any)
  static afterHooks = {
    find: async (results: any[]) => {
      // Could filter or transform results here
      return results;
    },
  };
}

