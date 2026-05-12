const request = require('supertest');
const app = require('../app');
const db = require('../config/db');
const jwt = require('jsonwebtoken');

// Mock db
jest.mock('../config/db', () => {
  let tasks = [];
  let users = [];
  return {
    getUsers: jest.fn(() => users),
    saveUsers: jest.fn((newUsers) => { users = newUsers; }),
    getTasks: jest.fn(() => tasks),
    saveTasks: jest.fn((newTasks) => { tasks = newTasks; })
  };
});

describe('Task Endpoints', () => {
  let token;
  let otherToken;
  const user = { id: 'user1', email: 'user1@example.com' };
  const otherUser = { id: 'user2', email: 'user2@example.com' };

  beforeAll(() => {
    token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    otherToken = jwt.sign({ id: otherUser.id, email: otherUser.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
  });

  beforeEach(() => {
    db.getTasks.mockReturnValue([]);
    db.saveTasks.mockImplementation((newTasks) => {
      db.getTasks.mockReturnValue(newTasks);
    });
  });

  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Test Task', description: 'Test Description' });

      expect(res.statusCode).toEqual(201);
      expect(res.body.data.title).toEqual('Test Task');
      expect(res.body.data.userId).toEqual(user.id);
    });

    it('should fail if title is missing', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({ description: 'Test Description' });

      expect(res.statusCode).toEqual(400);
    });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      // Add some tasks
      const tasks = [
        { id: 't1', userId: user.id, title: 'Task 1', completed: false, createdAt: '2023-01-01T00:00:00Z' },
        { id: 't2', userId: user.id, title: 'Task 2', completed: true, createdAt: '2023-01-02T00:00:00Z' },
        { id: 't3', userId: otherUser.id, title: 'Other Task', completed: false, createdAt: '2023-01-03T00:00:00Z' }
      ];
      db.saveTasks(tasks);
    });

    it('should get only current user tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.data.length).toEqual(2);
      expect(res.body.data.every(t => t.userId === user.id)).toBeTruthy();
    });

    it('should filter tasks by completion status', async () => {
      const res = await request(app)
        .get('/api/tasks?completed=true')
        .set('Authorization', `Bearer ${token}`);

      expect(res.body.data.length).toEqual(1);
      expect(res.body.data[0].completed).toBeTruthy();
    });

    it('should search tasks by title/description', async () => {
      const res = await request(app)
        .get('/api/tasks?search=Task 1')
        .set('Authorization', `Bearer ${token}`);

      expect(res.body.data.length).toEqual(1);
      expect(res.body.data[0].title).toEqual('Task 1');
    });

    it('should paginate results', async () => {
      const res = await request(app)
        .get('/api/tasks?page=1&limit=1')
        .set('Authorization', `Bearer ${token}`);

      expect(res.body.data.length).toEqual(1);
      expect(res.body.pagination.total).toEqual(2);
    });
  });

  describe('Ownership Enforcement', () => {
    let task;
    beforeEach(() => {
      task = { id: 't1', userId: user.id, title: 'My Task', completed: false };
      db.saveTasks([task]);
    });

    it('should not allow user B to view user A task', async () => {
      const res = await request(app)
        .get(`/api/tasks/${task.id}`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(res.statusCode).toEqual(403);
    });

    it('should not allow user B to update user A task', async () => {
      const res = await request(app)
        .put(`/api/tasks/${task.id}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ title: 'Stolen Task' });

      expect(res.statusCode).toEqual(403);
    });

    it('should not allow user B to delete user A task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${task.id}`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(res.statusCode).toEqual(403);
    });
  });
});
