// scratch/test-crud.js
const app = require('../app');
const request = require('supertest');

async function testCRUD() {
  console.log('--- Testing Task CRUD & Ownership ---');

  // 1. Create two users and get their tokens
  console.log('1. Setting up test users...');
  const userA = { email: `userA_${Date.now()}@test.com`, password: 'password' };
  const userB = { email: `userB_${Date.now()}@test.com`, password: 'password' };

  await request(app).post('/api/auth/register').send(userA);
  await request(app).post('/api/auth/register').send(userB);

  const loginA = await request(app).post('/api/auth/login').send(userA);
  const loginB = await request(app).post('/api/auth/login').send(userB);

  const tokenA = loginA.body.token;
  const tokenB = loginB.body.token;

  // 2. User A creates a task
  console.log('\n2. User A creating a task...');
  const taskRes = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ title: 'Task from User A', description: 'Secret info' });
  
  const taskId = taskRes.body.id;
  console.log('Task created:', taskId);

  // 3. User B tries to access User A's task
  console.log('\n3. User B trying to access User A\'s task (Expected 403)...');
  const getFail = await request(app)
    .get(`/api/tasks/${taskId}`)
    .set('Authorization', `Bearer ${tokenB}`);
  
  console.log('Access Response:', getFail.status, getFail.body);

  // 4. User A updates their own task
  console.log('\n4. User A updating their own task...');
  const updateRes = await request(app)
    .put(`/api/tasks/${taskId}`)
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ title: 'Updated Title' });
  
  console.log('Update Response:', updateRes.status, updateRes.body.title);

  // 5. User A toggles completion
  console.log('\n5. User A toggling completion...');
  const toggleRes = await request(app)
    .patch(`/api/tasks/${taskId}/complete`)
    .set('Authorization', `Bearer ${tokenA}`);
  
  console.log('Toggle Response:', toggleRes.status, 'Completed:', toggleRes.body.completed);

  // 6. User A deletes their task
  console.log('\n6. User A deleting their task...');
  const delRes = await request(app)
    .delete(`/api/tasks/${taskId}`)
    .set('Authorization', `Bearer ${tokenA}`);
  
  console.log('Delete Response:', delRes.status, delRes.body);

  // 7. Verify task is gone
  console.log('\n7. Verifying task is gone...');
  const finalCheck = await request(app)
    .get(`/api/tasks/${taskId}`)
    .set('Authorization', `Bearer ${tokenA}`);
  
  console.log('Final Check Response (Expected 404):', finalCheck.status);

  console.log('\n--- Task CRUD Test Completed ---');
}

testCRUD();
