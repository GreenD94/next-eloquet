# Testing Guide

This document explains how to test the @next-orm/core package.

## Prerequisites

1. MongoDB running locally or accessible via `MONGODB_URI`
2. Node.js 18+ installed
3. Dependencies installed: `npm install`

## Test Structure

```
tests/
├── models/              # Test models (User, Magazine, Subscription)
├── setup.ts            # Test setup and teardown
├── unit/                # Unit tests
│   └── orm/            # ORM unit tests
└── integration/         # Integration tests
    ├── models.test.ts   # Model CRUD operations
    ├── server-actions.test.ts  # Server actions
    ├── query-builder.test.ts   # Query builder
    └── hooks.test.ts    # Hook system
```

## Test Models

### User Model
- Simple model with email, name, createdAt
- Tests basic CRUD operations

### Magazine Model
- Model with title, description, price, publishedAt
- Tests numeric queries and filtering

### Subscription Model
- Model with userId, magazineId, status, dates
- Tests:
  - Validation hooks (status validation)
  - Before hooks (default end date)
  - After hooks (data transformation)
  - Relationships (user and magazine references)

## Running Tests

### All Tests

```bash
npm test
```

### Watch Mode

```bash
npm test
# Tests run in watch mode by default
```

### UI Mode

```bash
npm run test:ui
```

### Coverage

```bash
npm run test:coverage
```

### CI Mode (Run Once)

```bash
npm run test:run
```

## Test Scenarios

### Model Tests

Tests cover:
- ✅ Create operations
- ✅ Find by ID
- ✅ Query with where clauses
- ✅ Get all records
- ✅ Update operations
- ✅ Delete operations
- ✅ Pagination
- ✅ Sorting
- ✅ Complex queries

### Server Action Tests

Tests cover:
- ✅ Get with pagination
- ✅ Get with where clauses
- ✅ Get with sorting
- ✅ Post (create) operations
- ✅ Update operations
- ✅ Delete operations
- ✅ Error handling

### Query Builder Tests

Tests cover:
- ✅ Where clause chaining
- ✅ Different operators (=, >, <, in, etc.)
- ✅ Pagination
- ✅ Ordering (asc/desc)
- ✅ Limit and skip
- ✅ Count and exists
- ✅ First and find
- ✅ Complex queries

### Hook Tests

Tests cover:
- ✅ Validation hooks
- ✅ Before hooks
- ✅ After hooks
- ✅ Hook execution order

## Environment Setup

### Local MongoDB

```bash
# Start MongoDB locally
mongod

# Or use Docker
docker run -d -p 27017:27017 mongo
```

### Environment Variables

Create `.env.test` (optional):

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_TEST_DATABASE=nextorm_test
```

Or set in shell:

```bash
export MONGODB_URI="mongodb://localhost:27017"
```

## Test Database

Tests use a separate database: `nextorm_test`

Collections are cleaned before each test to ensure isolation.

## Expected Test Results

All tests should pass:

- ✅ Model CRUD Operations (User, Magazine, Subscription)
- ✅ Server Actions (Get, Post, Update, Delete)
- ✅ Query Builder (Where, Pagination, Ordering, etc.)
- ✅ Hooks (Validation, Before, After)

## Troubleshooting

### MongoDB Connection Issues

If tests fail with connection errors:

1. Verify MongoDB is running: `mongosh --eval "db.version()"`
2. Check `MONGODB_URI` is set correctly
3. Ensure MongoDB is accessible from test environment

### Test Failures

If tests fail:

1. Check MongoDB is running
2. Verify test database is accessible
3. Check for port conflicts
4. Review test output for specific errors

### Clean Test Database

To manually clean test database:

```bash
mongosh nextorm_test
> db.users.deleteMany({})
> db.magazines.deleteMany({})
> db.subscriptions.deleteMany({})
> db._seeders.deleteMany({})
```

## Continuous Integration

For CI/CD pipelines:

```bash
# Set MongoDB URI
export MONGODB_URI="mongodb://localhost:27017"

# Run tests once
npm run test:run

# Check coverage
npm run test:coverage
```

## Coverage Goals

Target coverage:
- Models: 100%
- Server Actions: 100%
- Query Builder: 100%
- Hooks: 90%+

Run `npm run test:coverage` to see current coverage.

