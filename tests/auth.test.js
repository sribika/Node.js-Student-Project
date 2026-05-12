const request = require('supertest');
const app = require('../app');
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

// Mock db to avoid touching real data
jest.mock('../config/db', () => {
  let users = [];
  return {
    getUsers: jest.fn(() => users),
    saveUsers: jest.fn((newUsers) => { users = newUsers; }),
    getTasks: jest.fn(() => []),
    saveTasks: jest.fn()
  };
});

describe('Auth Endpoints', () => {
  const testUser = {
    email: 'test@example.com',
    password: 'password123'
  };

  beforeEach(() => {
    // Clear the mock users array before each test
    db.getUsers.mockReturnValue([]);
    db.saveUsers.mockImplementation((newUsers) => {
      db.getUsers.mockReturnValue(newUsers);
    });
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.statusCode).toEqual(201);
      expect(res.body.status).toEqual('success');
      expect(res.body).toHaveProperty('token');
    });

    it('should fail to register with an existing email', async () => {
      // Pre-register user
      await request(app).post('/api/auth/register').send(testUser);

      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.statusCode).toEqual(409);
      expect(res.body.status).toEqual('fail');
      expect(res.body.message).toContain('already exists');
    });

    it('should fail with invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'invalid-email', password: 'password123' });

      expect(res.statusCode).toEqual(400);
      expect(res.body.status).toEqual('fail');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(testUser);
    });

    it('should login successfully with correct credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send(testUser);

      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('success');
      expect(res.body).toHaveProperty('token');
    });

    it('should fail login with wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: testUser.email, password: 'wrongpassword' });

      expect(res.statusCode).toEqual(401);
      expect(res.body.status).toEqual('fail');
    });

    it('should fail login with non-existent user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nonexistent@example.com', password: 'password123' });

      expect(res.statusCode).toEqual(401);
      expect(res.body.status).toEqual('fail');
    });
  });
});
