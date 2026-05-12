// scratch/test-validation.js
const app = require('../app');
const request = require('supertest');

async function testValidation() {
  console.log('--- Testing Validation & Error Handling ---');

  // 1. Invalid email registration
  console.log('1. Registering with invalid email...');
  const res1 = await request(app)
    .post('/api/auth/register')
    .send({ email: 'invalid-email', password: 'password' });
  console.log('Response (Expected 400):', res1.status, res1.body.message);

  // 2. Short password registration
  console.log('\n2. Registering with short password...');
  const res2 = await request(app)
    .post('/api/auth/register')
    .send({ email: 'valid@test.com', password: '123' });
  console.log('Response (Expected 400):', res2.status, res2.body.message);

  // 3. Duplicate email registration
  console.log('\n3. Registering with duplicate email...');
  const testEmail = `dup_${Date.now()}@test.com`;
  await request(app).post('/api/auth/register').send({ email: testEmail, password: 'password123' });
  const res3 = await request(app)
    .post('/api/auth/register')
    .send({ email: testEmail, password: 'password123' });
  console.log('Response (Expected 409):', res3.status, res3.body.message);

  // 4. Missing fields in task creation
  console.log('\n4. Creating task without title...');
  const loginRes = await request(app).post('/api/auth/login').send({ email: testEmail, password: 'password123' });
  const token = loginRes.body.token;

  const res4 = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${token}`)
    .send({ description: 'No title here' });
  console.log('Response (Expected 400):', res4.status, res4.body.message);

  // 5. Route not found
  console.log('\n5. Accessing non-existent route...');
  const res5 = await request(app).get('/api/not-a-route');
  console.log('Response (Expected 404):', res5.status, res5.body.message);

  console.log('\n--- Validation Test Completed ---');
}

testValidation();
