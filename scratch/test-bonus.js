// scratch/test-bonus.js
const app = require('../app');
const request = require('supertest');

async function testBonus() {
  console.log('--- Testing Bonus Features ---');

  const testEmail = `bonus_${Date.now()}@test.com`;
  const testPassword = 'password123';

  await request(app).post('/api/auth/register').send({ email: testEmail, password: testPassword });
  const loginRes = await request(app).post('/api/auth/login').send({ email: testEmail, password: testPassword });
  const token = loginRes.body.token;

  // 1. Create multiple tasks
  console.log('1. Creating sample tasks...');
  const tasks = [
    { title: 'Apple', description: 'Fruit', completed: false },
    { title: 'Banana', description: 'Yellow fruit', completed: true },
    { title: 'Carrot', description: 'Vegetable', completed: false },
    { title: 'Date', description: 'Sweet fruit', completed: true },
    { title: 'Eggplant', description: 'Purple veg', completed: false }
  ];

  for (const t of tasks) {
    await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send(t);
  }

  // 2. Test Filtering
  console.log('\n2. Testing Filter (completed=true)...');
  const filterRes = await request(app)
    .get('/api/tasks?completed=true')
    .set('Authorization', `Bearer ${token}`);
  console.log('Results:', filterRes.body.results, '(Expected 2)');

  // 3. Test Search
  console.log('\n3. Testing Search (search=fruit)...');
  const searchRes = await request(app)
    .get('/api/tasks?search=fruit')
    .set('Authorization', `Bearer ${token}`);
  console.log('Results:', searchRes.body.results, '(Expected 3: Apple, Banana, Date)');

  // 4. Test Sorting
  console.log('\n4. Testing Sort (sortBy=title&order=asc)...');
  const sortRes = await request(app)
    .get('/api/tasks?sortBy=title&order=asc')
    .set('Authorization', `Bearer ${token}`);
  console.log('First task:', sortRes.body.data[0].title, '(Expected Apple)');

  // 5. Test Pagination
  console.log('\n5. Testing Pagination (page=2&limit=2)...');
  const pageRes = await request(app)
    .get('/api/tasks?page=2&limit=2&sortBy=title&order=asc')
    .set('Authorization', `Bearer ${token}`);
  console.log('Page results:', pageRes.body.results, 'Total:', pageRes.body.pagination.total);
  console.log('Tasks on page 2:', pageRes.body.data.map(t => t.title), '(Expected Carrot, Date)');

  console.log('\n--- Bonus Features Test Completed ---');
}

testBonus();
