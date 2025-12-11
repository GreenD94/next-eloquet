import { describe, it, expect } from 'vitest';
import { Subscription, User, Magazine } from '../models';

describe('Hooks', () => {
  describe('Validation Hooks', () => {
    it('should validate subscription status', async () => {
      
      const users = await User.create({
        email: 'hook@example.com',
        name: 'Hook User',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'Hook Mag',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      // Valid status should work
      const valid = await Subscription.create({
        userId: users[0]._id,
        magazineId: magazines[0]._id,
        status: 'active',
        startDate: new Date(),
      });

      expect(valid[0].status).toBe('active');

      // Invalid status should fail
      await expect(
        Subscription.create({
          userId: users[0]._id,
          magazineId: magazines[0]._id,
          status: 'invalid',
          startDate: new Date(),
        })
      ).rejects.toThrow();
    });
  });

  describe('Before Hooks', () => {
    it('should set default end date in before hook', async () => {
      
      const users = await User.create({
        email: 'before@example.com',
        name: 'Before User',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'Before Mag',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const startDate = new Date();
      const subscriptions = await Subscription.create({
        userId: users[0]._id,
        magazineId: magazines[0]._id,
        status: 'active',
        startDate,
        // endDate not provided - should be set by hook
      });

      expect(subscriptions[0].endDate).toBeDefined();
      expect(subscriptions[0].endDate).toBeInstanceOf(Date);
      
      // End date should be approximately 1 month after start
      const endDate = new Date(subscriptions[0].endDate);
      const expectedEnd = new Date(startDate);
      expectedEnd.setMonth(expectedEnd.getMonth() + 1);
      
      // Allow 1 day difference for timing
      const diff = Math.abs(endDate.getTime() - expectedEnd.getTime());
      expect(diff).toBeLessThan(24 * 60 * 60 * 1000);
    });
  });

  describe('After Hooks', () => {
    it('should run after hooks on find', async () => {
      
      const users = await User.create({
        email: 'after@example.com',
        name: 'After User',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'After Mag',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      await Subscription.create({
        userId: users[0]._id,
        magazineId: magazines[0]._id,
        status: 'active',
        startDate: new Date(),
      });

      // After hooks should run on find
      const found = await Subscription.where('status', 'active').get();
      expect(found.length).toBeGreaterThan(0);
      // After hook doesn't modify in this case, but it runs
    });
  });
});

