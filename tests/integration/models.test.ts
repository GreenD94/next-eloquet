import { describe, it, expect } from 'vitest';
import { User, Magazine, Subscription } from '../models';

describe('Model CRUD Operations', () => {
  describe('User Model', () => {
    it('should create a user', async () => {
      const users = await User.create({
        email: 'test@example.com',
        name: 'Test User',
        createdAt: new Date(),
      });

      expect(users).toBeInstanceOf(Array);
      expect(users.length).toBe(1);
      expect(users[0].email).toBe('test@example.com');
      expect(users[0].name).toBe('Test User');
      expect(users[0]._id).toBeDefined();
    });

    it('should find user by ID', async () => {
      const created = await User.create({
        email: 'find@example.com',
        name: 'Find User',
        createdAt: new Date(),
      });

      const found = await User.find(created[0]._id);
      expect(found).toBeInstanceOf(Array);
      expect(found.length).toBe(1);
      expect(found[0].email).toBe('find@example.com');
    });

    it('should query users by email', async () => {
      await User.create({
        email: 'admin@example.com',
        name: 'Admin',
        createdAt: new Date(),
      });

      const users = await User.where('email', 'admin@example.com').get();
      expect(users.length).toBe(1);
      expect(users[0].email).toBe('admin@example.com');
    });

    it('should get all users', async () => {
      await User.create({
        email: 'user1@example.com',
        name: 'User 1',
        createdAt: new Date(),
      });
      await User.create({
        email: 'user2@example.com',
        name: 'User 2',
        createdAt: new Date(),
      });

      const users = await User.all();
      expect(users.length).toBe(2);
    });

    it('should update user', async () => {
      const created = await User.create({
        email: 'update@example.com',
        name: 'Original Name',
        createdAt: new Date(),
      });

      const user = new User();
      Object.assign(user, created[0]);
      user.name = 'Updated Name';
      await user.update();

      const updated = await User.find(created[0]._id);
      expect(updated[0].name).toBe('Updated Name');
    });

    it('should delete user', async () => {
      const created = await User.create({
        email: 'delete@example.com',
        name: 'Delete User',
        createdAt: new Date(),
      });

      const user = new User();
      Object.assign(user, created[0]);
      const deleted = await user.delete();

      expect(deleted).toBe(true);

      const found = await User.find(created[0]._id);
      expect(found.length).toBe(0);
    });
  });

  describe('Magazine Model', () => {
    it('should create a magazine', async () => {
      const magazines = await Magazine.create({
        title: 'Tech Weekly',
        description: 'Weekly tech news',
        price: 9.99,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      expect(magazines.length).toBe(1);
      expect(magazines[0].title).toBe('Tech Weekly');
      expect(magazines[0].price).toBe(9.99);
    });

    it('should query magazines by price', async () => {
      await Magazine.create({
        title: 'Expensive Mag',
        price: 29.99,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      await Magazine.create({
        title: 'Cheap Mag',
        price: 4.99,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const expensive = await Magazine.where('price', '>', 20).get();
      expect(expensive.length).toBe(1);
      expect(expensive[0].title).toBe('Expensive Mag');
    });

    it('should query magazines with multiple conditions', async () => {
      await Magazine.create({
        title: 'Tech Magazine',
        price: 15.99,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const mags = await Magazine
        .where('price', '>', 10)
        .where('price', '<', 20)
        .get();

      expect(mags.length).toBe(1);
    });
  });

  describe('Subscription Model', () => {
    it('should create subscription with default dates', async () => {
      // Create user and magazine first
      const users = await User.create({
        email: 'sub@example.com',
        name: 'Sub User',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'Test Mag',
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

      expect(subscriptions.length).toBe(1);
      expect(subscriptions[0].status).toBe('active');
      expect(subscriptions[0].startDate).toBeDefined();
      expect(subscriptions[0].endDate).toBeDefined();
      expect(subscriptions[0].createdAt).toBeDefined();
    });

    it('should validate subscription status', async () => {
      const users = await User.create({
        email: 'test2@example.com',
        name: 'Test 2',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'Mag 2',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      await expect(
        Subscription.create({
          userId: users[0]._id,
          magazineId: magazines[0]._id,
          status: 'invalid-status',
          startDate: new Date(),
        })
      ).rejects.toThrow('Status must be one of');
    });

    it('should query active subscriptions', async () => {
      const users = await User.create({
        email: 'active@example.com',
        name: 'Active User',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'Active Mag',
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

      await Subscription.create({
        userId: users[0]._id,
        magazineId: magazines[0]._id,
        status: 'expired',
        startDate: new Date(),
      });

      const active = await Subscription.where('status', 'active').get();
      expect(active.length).toBe(1);
      expect(active[0].status).toBe('active');
    });

    it('should query subscriptions by end date', async () => {
      const users = await User.create({
        email: 'expired@example.com',
        name: 'Expired User',
        createdAt: new Date(),
      });

      const magazines = await Magazine.create({
        title: 'Expired Mag',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const pastDate = new Date();
      pastDate.setMonth(pastDate.getMonth() - 1);
      const pastEndDate = new Date(pastDate);
      pastEndDate.setDate(pastEndDate.getDate() + 7);

      await Subscription.create({
        userId: users[0]._id,
        magazineId: magazines[0]._id,
        status: 'expired',
        startDate: pastDate,
        endDate: pastEndDate,
        createdAt: new Date(),
      });

      const now = new Date();
      const expired = await Subscription
        .where('endDate', '<', now)
        .get();

      expect(expired.length).toBeGreaterThan(0);
    });

    it('should query subscriptions by user', async () => {
      const users = await User.create({
        email: 'multi@example.com',
        name: 'Multi User',
        createdAt: new Date(),
      });

      const mag1 = await Magazine.create({
        title: 'Mag 1',
        price: 10,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const mag2 = await Magazine.create({
        title: 'Mag 2',
        price: 15,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      await Subscription.create({
        userId: users[0]._id,
        magazineId: mag1[0]._id,
        status: 'active',
        startDate: new Date(),
        createdAt: new Date(),
      });

      await Subscription.create({
        userId: users[0]._id,
        magazineId: mag2[0]._id,
        status: 'active',
        startDate: new Date(),
        createdAt: new Date(),
      });

      const userSubs = await Subscription
        .where('userId', users[0]._id)
        .get();

      expect(userSubs.length).toBe(2);
    });
  });
});

