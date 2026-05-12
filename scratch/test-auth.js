// scratch/test-auth.js
// This script simulates API calls using internal app instance (supertest-like but simpler for quick check)
const app = require('../app');
const request = require('supertest');

async function testAuth() {
  console.log('--- Testing Auth Flow ---');
  
  const testEmail = `user_${Date.now()}@example.com`;
  const testPassword = 'password123';

  // 1. Register
  console.log('1. Registering user...');
  const regRes = await request(app)
    .post('/api/auth/register')
    .send({ email: testEmail, password: testPassword });
  
  console.log('Register Response:', regRes.status, regRes.body);

  if (regRes.status !== 201) {
    console.error('Registration failed!');
    return;
  }

  // 2. Login
  console.log('\n2. Logging in...');
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: testEmail, password: testPassword });
  
  console.log('Login Response:', loginRes.status, loginRes.body);
  const token = loginRes.body.token;

  if (!token) {
    console.error('Login failed (no token)!');
    return;
  }

  // 3. Access protected route
  console.log('\n3. Accessing protected route...');
  const protRes = await request(app)
    .get('/api/protected')
    .set('Authorization', `Bearer ${token}`);
  
  console.log('Protected Route Response:', protRes.status, protRes.body);

  if (protRes.status !== 200) {
    console.error('Protected route access failed!');
    return;
  }

  // 4. Access protected route with invalid token
  console.log('\n4. Accessing protected route with invalid token...');
  const failRes = await request(app)
    .get('/api/protected')
    .set('Authorization', 'Bearer invalidtoken');
  
  console.log('Invalid Token Response (Expected 401):', failRes.status, failRes.body);

  console.log('\n--- Auth Test Completed ---');
}

testAuth();
