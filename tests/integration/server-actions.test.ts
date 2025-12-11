import { describe, it, expect } from 'vitest';
import { getModelServerAction, postModelServerAction, updateModelServerAction, deleteModelServerAction } from '../../src/server-actions';
import { User, Magazine, Subscription } from '../models';

describe('Server Actions', () => {
  describe('Get Actions', () => {
    it('should get users with pagination', async () => {
      // Create test users
      for (let i = 0; i < 5; i++) {
        await User.create({
          email: `user${i}@example.com`,
          name: `User ${i}`,
          createdAt: new Date(),
        });
      }

      const result = await getModelServerAction('User', {
        query: {
          pagination: { page: 1, pageSize: 2 },
        },
      });

      expect(result.success).toBe(true);
      expect(result.data).toBeInstanceOf(Array);
      expect(result.data!.length).toBe(2);
      expect(result.pagination).toBeDefined();
      expect(result.pagination!.total).toBe(5);
      expect(result.pagination!.page).toBe(1);
      expect(result.pagination!.pageSize).toBe(2);
    });

    it('should get users with where clause', async () => {
      await User.create({
        email: 'filtered@example.com',
        name: 'Filtered User',
        createdAt: new Date(),
      });

      const result = await getModelServerAction('User', {
        query: {
          where: [
            { field: 'email', operator: '=', value: 'filtered@example.com' },
          ],
        },
      });

      expect(result.success).toBe(true);
      expect(result.data!.length).toBe(1);
      expect(result.data![0].email).toBe('filtered@example.com');
    });

    it('should get magazines with sorting', async () => {
      await Magazine.create({
        title: 'A Magazine',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      await Magazine.create({
        title: 'B Magazine',
        price: 20,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const result = await getModelServerAction('Magazine', {
        query: {
          sort: {
            field: 'title',
            direction: 'asc',
          },
        },
      });

      expect(result.success).toBe(true);
      expect(result.data!.length).toBe(2);
      expect(result.data![0].title).toBe('A Magazine');
    });
  });

  describe('Post Actions (Create)', () => {
    it('should create user via server action', async () => {
      const result = await postModelServerAction('User', {
        data: {
          email: 'server@example.com',
          name: 'Server User',
          createdAt: new Date(),
        },
      });

      expect(result.success).toBe(true);
      expect(result.data).toBeInstanceOf(Array);
      expect(result.data!.length).toBe(1);
      expect(result.data![0].email).toBe('server@example.com');
    });

    it('should create magazine via server action', async () => {
      const result = await postModelServerAction('Magazine', {
        data: {
          title: 'Server Magazine',
          price: 12.99,
          publishedAt: new Date(),
          createdAt: new Date(),
        },
      });

      expect(result.success).toBe(true);
      expect(result.data![0].title).toBe('Server Magazine');
      expect(result.data![0].price).toBe(12.99);
    });

    it('should create subscription via server action', async () => {
      const users = await User.create({
        email: 'subuser@example.com',
        name: 'Sub User',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'Sub Magazine',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const result = await postModelServerAction('Subscription', {
        data: {
          userId: users[0]._id,
          magazineId: magazines[0]._id,
          status: 'active',
          startDate: new Date(),
        },
      });

      expect(result.success).toBe(true);
      expect(result.data![0].status).toBe('active');
      expect(result.data![0].endDate).toBeDefined(); // Should be set by before hook
    });
  });

  describe('Update Actions', () => {
    it('should update user name', async () => {
      const users = await User.create({
        email: 'update@example.com',
        name: 'Original Name',
        createdAt: new Date(),
      });

      const result = await updateModelServerAction('User', {
        query: {
          where: [{ field: '_id', operator: '=', value: users[0]._id }],
        },
        data: {
          name: 'Updated Name',
        },
      });

      expect(result.success).toBe(true);
      expect(result.data![0].name).toBe('Updated Name');
    });

    it('should update subscription status', async () => {
      const users = await User.create({
        email: 'status@example.com',
        name: 'Status User',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'Status Mag',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const subscriptions = await Subscription.create({
        userId: users[0]._id,
        magazineId: magazines[0]._id,
        status: 'active',
        startDate: new Date(),
      });

      const result = await updateModelServerAction('Subscription', {
        query: {
          where: [{ field: '_id', operator: '=', value: subscriptions[0]._id }],
        },
        data: {
          status: 'cancelled',
        },
      });

      expect(result.success).toBe(true);
      expect(result.data![0].status).toBe('cancelled');
    });

    it('should update multiple magazines', async () => {
      await Magazine.create({
        title: 'Mag 1',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      await Magazine.create({
        title: 'Mag 2',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const result = await updateModelServerAction('Magazine', {
        query: {
          where: [{ field: 'price', operator: '=', value: 10 }],
        },
        data: {
          price: 15,
        },
      });

      expect(result.success).toBe(true);
      expect(result.data!.length).toBe(2);
      expect(result.data![0].price).toBe(15);
      expect(result.data![1].price).toBe(15);
    });
  });

  describe('Delete Actions', () => {
    it('should delete user via server action', async () => {
      const users = await User.create({
        email: 'delete@example.com',
        name: 'Delete User',
        createdAt: new Date(),
      });

      const result = await deleteModelServerAction('User', {
        query: {
          where: [{ field: '_id', operator: '=', value: users[0]._id }],
        },
      });

      expect(result.success).toBe(true);

      // Verify deleted
      const found = await User.find(users[0]._id);
      expect(found.length).toBe(0);
    });

    it('should delete subscription via server action', async () => {
      const users = await User.create({
        email: 'delsub@example.com',
        name: 'Del Sub User',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'Del Mag',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const subscriptions = await Subscription.create({
        userId: users[0]._id,
        magazineId: magazines[0]._id,
        status: 'active',
        startDate: new Date(),
      });

      const result = await deleteModelServerAction('Subscription', {
        query: {
          where: [{ field: '_id', operator: '=', value: subscriptions[0]._id }],
        },
      });

      expect(result.success).toBe(true);

      const found = await Subscription.find(subscriptions[0]._id);
      expect(found.length).toBe(0);
    });

    it('should return error when deleting non-existent record', async () => {
      const result = await deleteModelServerAction('User', {
        query: {
          where: [{ field: '_id', operator: '=', value: 'nonexistent-id' }],
        },
      });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});

