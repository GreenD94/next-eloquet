import { describe, it, expect } from 'vitest';
import { User, Magazine, Subscription } from '../models';

describe('Query Builder', () => {
  describe('Where Clauses', () => {
    it('should chain where clauses', async () => {
      await User.create({
        email: 'chain@example.com',
        name: 'Chain User',
        createdAt: new Date(),
      });

      const users = await User
        .where('email', 'chain@example.com')
        .where('name', 'Chain User')
        .get();

      expect(users.length).toBe(1);
    });

    it('should support different operators', async () => {
      await Magazine.create({
        title: 'Expensive',
        price: 29.99,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      await Magazine.create({
        title: 'Cheap',
        price: 4.99,
        publishedAt: new Date(),
        createdAt: new Date(),
      });

      const expensive = await Magazine.where('price', '>', 20).get();
      expect(expensive.length).toBe(1);

      const cheap = await Magazine.where('price', '<', 10).get();
      expect(cheap.length).toBe(1);
    });

    it('should support in operator', async () => {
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

      const users = await User
        .where('email', 'in', ['user1@example.com', 'user2@example.com'])
        .get();

      expect(users.length).toBe(2);
    });
  });

  describe('Pagination', () => {
    it('should support pagination', async () => {
      for (let i = 0; i < 10; i++) {
        await Magazine.create({
          title: `Mag ${i}`,
          price: i * 10,
          publishedAt: new Date(),
          createdAt: new Date(),
        });
      }

      const result = await Magazine
        .where('price', '>', 0)
        .paginate(1, 5);

      expect(result.data.length).toBe(5);
      expect(result.pagination.total).toBe(10);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.pageSize).toBe(5);
      expect(result.pagination.totalPages).toBe(2);
    });

    it('should support second page', async () => {
      for (let i = 0; i < 10; i++) {
        await User.create({
          email: `user${i}@example.com`,
          name: `User ${i}`,
          createdAt: new Date(),
        });
      }

      const result = await User.paginate(2, 5);

      expect(result.data.length).toBe(5);
      expect(result.pagination.page).toBe(2);
    });
  });

  describe('Ordering', () => {
    it('should support ascending order', async () => {
      await Magazine.create({ title: 'C Mag', price: 30, publishedAt: new Date(), createdAt: new Date() });
      await Magazine.create({ title: 'A Mag', price: 10, publishedAt: new Date(), createdAt: new Date() });
      await Magazine.create({ title: 'B Mag', price: 20, publishedAt: new Date(), createdAt: new Date() });

      const magazines = await Magazine
        .orderBy('title', 'asc')
        .get();

      expect(magazines[0].title).toBe('A Mag');
      expect(magazines[1].title).toBe('B Mag');
      expect(magazines[2].title).toBe('C Mag');
    });

    it('should support descending order', async () => {
      await Magazine.create({ title: 'A Mag', price: 10, publishedAt: new Date(), createdAt: new Date() });
      await Magazine.create({ title: 'B Mag', price: 20, publishedAt: new Date(), createdAt: new Date() });
      await Magazine.create({ title: 'C Mag', price: 30, publishedAt: new Date(), createdAt: new Date() });

      const magazines = await Magazine
        .orderBy('title', 'desc')
        .get();

      expect(magazines[0].title).toBe('C Mag');
      expect(magazines[2].title).toBe('A Mag');
    });
  });

  describe('Limit and Skip', () => {
    it('should limit results', async () => {
      for (let i = 0; i < 5; i++) {
        await User.create({
          email: `limit${i}@example.com`,
          name: `User ${i}`,
          createdAt: new Date(),
        });
      }

      const users = await User.limit(3).get();
      expect(users.length).toBe(3);
    });

    it('should skip results', async () => {
      for (let i = 0; i < 5; i++) {
        await User.create({
          email: `skip${i}@example.com`,
          name: `User ${i}`,
          createdAt: new Date(),
        });
      }

      const users = await User.skip(2).limit(2).get();
      expect(users.length).toBe(2);
    });
  });

  describe('Count and Exists', () => {
    it('should count records', async () => {
      for (let i = 0; i < 5; i++) {
        await Magazine.create({
          title: `Mag ${i}`,
          price: 10,
          publishedAt: new Date(),
          createdAt: new Date(),
        });
      }

      const count = await Magazine.count();
      expect(count).toBe(5);
    });

    it('should check if records exist', async () => {
      await User.create({
        email: 'exists@example.com',
        name: 'Exists User',
        createdAt: new Date(),
      });

      const exists = await User.where('email', 'exists@example.com').exists();
      expect(exists).toBe(true);

      const notExists = await User.where('email', 'notexists@example.com').exists();
      expect(notExists).toBe(false);
    });
  });

  describe('First and Find', () => {
    it('should get first record', async () => {
      await User.create({
        email: 'first1@example.com',
        name: 'First 1',
        createdAt: new Date(),
      });

      await User.create({
        email: 'first2@example.com',
        name: 'First 2',
        createdAt: new Date(),
      });

      const first = await User.first();
      expect(first).toBeInstanceOf(Array);
      expect(first.length).toBe(1);
    });

    it('should find by ID', async () => {
      const created = await User.create({
        email: 'findid@example.com',
        name: 'Find ID',
        createdAt: new Date(),
      });

      const found = await User.find(created[0]._id);
      expect(found.length).toBe(1);
      expect(found[0]._id).toBe(created[0]._id);
    });
  });

  describe('Complex Queries', () => {
    it('should combine where, order, and limit', async () => {
      await Magazine.create({ title: 'A', price: 10, publishedAt: new Date(), createdAt: new Date() });
      await Magazine.create({ title: 'B', price: 20, publishedAt: new Date(), createdAt: new Date() });
      await Magazine.create({ title: 'C', price: 30, publishedAt: new Date(), createdAt: new Date() });

      const mags = await Magazine
        .where('price', '>', 5)
        .orderBy('price', 'asc')
        .limit(2)
        .get();

      expect(mags.length).toBe(2);
      expect(mags[0].price).toBe(10);
      expect(mags[1].price).toBe(20);
    });
  });
});

