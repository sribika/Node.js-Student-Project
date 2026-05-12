const request = require('supertest');
const app = require('../app');

async function runEdgeCases() {
  console.log('--- Starting Edge Case Testing ---');

  // 1. Empty inputs on Register
  console.log('\n[1] Testing empty inputs on Register...');
  const res1 = await request(app).post('/api/auth/register').send({});
  console.log(`Status: ${res1.statusCode}, Message: ${res1.body.message}`);

  // 2. Invalid email format
  console.log('\n[2] Testing invalid email format...');
  const res2 = await request(app).post('/api/auth/register').send({ email: 'not-an-email', password: '123' });
  console.log(`Status: ${res2.statusCode}, Message: ${res2.body.message}`);

  // 3. Duplicate email
  console.log('\n[3] Testing duplicate email...');
  const email = `test-${Date.now()}@example.com`;
  await request(app).post('/api/auth/register').send({ email, password: 'password123' });
  const res3 = await request(app).post('/api/auth/register').send({ email, password: 'password123' });
  console.log(`Status: ${res3.statusCode}, Message: ${res3.body.message}`);

  // 4. Invalid Token
  console.log('\n[4] Testing invalid token...');
  const res4 = await request(app).get('/api/tasks').set('Authorization', 'Bearer invalid-token');
  console.log(`Status: ${res4.statusCode}, Message: ${res4.body.message}`);

  // 5. Missing Token
  console.log('\n[5] Testing missing token...');
  const res5 = await request(app).get('/api/tasks');
  console.log(`Status: ${res5.statusCode}, Message: ${res5.body.message}`);

  // 6. Accessing non-existent task
  console.log('\n[6] Testing non-existent task...');
  const loginRes = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
  const token = loginRes.body.token;
  const res6 = await request(app).get('/api/tasks/non-existent-id').set('Authorization', `Bearer ${token}`);
  console.log(`Status: ${res6.statusCode}, Message: ${res6.body.message}`);

  // 7. Missing required fields in Task creation
  console.log('\n[7] Testing missing fields in Task creation...');
  const res7 = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ description: 'No title here' });
  console.log(`Status: ${res7.statusCode}, Message: ${res7.body.message}`);

  console.log('\n--- Edge Case Testing Complete ---');
}

runEdgeCases().catch(err => {
  console.error('Test script failed:', err);
  process.exit(1);
});
