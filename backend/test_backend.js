const http = require('http');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_123456';

const app = require('./src/server');
const User = require('./src/models/User');
const Task = require('./src/models/Task');

let server;
let mongod;
let port = 5002;
let baseUrl = `http://localhost:${port}/api`;

const request = async (method, path, body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const url = new URL(`${baseUrl}${path}`);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, body: json });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
};

const runTests = async () => {
  console.log('--- Starting Backend Verification Tests ---');
  let passed = 0;
  let failed = 0;

  const assert = (condition, testName) => {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  };

  try {
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      await mongoose.disconnect();
      await mongoose.connect(uri);
      console.log('Connected to In-Memory MongoDB Server for automated tests.');
    } catch (e) {
      console.log('MongoMemoryServer not started, testing default connection:', e.message);
    }

    server = app.listen(port);
    await new Promise((resolve) => server.once('listening', resolve));
    console.log(`Test server running on port ${port}`);

    if (mongoose.connection.readyState !== 1) {
      console.log('[INFO] MongoDB is not connected. Skipping DB-dependent assertions.');
      server.close();
      return;
    }

    // Clean test collections
    await User.deleteMany({});
    await Task.deleteMany({});

    // 1. Test Health Route
    const health = await request('GET', '/health');
    assert(health.status === 200 && health.body.status === 'ok', 'GET /api/health responds 200 ok');

    // 2. Test Signup - Validation error (short password)
    const invalidSignup = await request('POST', '/auth/signup', {
      email: 'testuser1@example.com',
      password: '123'
    });
    assert(invalidSignup.status === 400 && invalidSignup.body.error.code === 'INVALID_PASSWORD', 'POST /auth/signup validates password min 8 chars');

    // 3. Test Signup - Validation error (invalid email format)
    const invalidEmailSignup = await request('POST', '/auth/signup', {
      email: 'invalid-email-format',
      password: 'password12345'
    });
    assert(invalidEmailSignup.status === 400 && invalidEmailSignup.body.error.code === 'INVALID_EMAIL', 'POST /auth/signup validates email format');

    // 4. Test Signup - Success
    const signupRes = await request('POST', '/auth/signup', {
      email: 'testuser1@example.com',
      password: 'password12345'
    });
    assert(signupRes.status === 201 && signupRes.body.token && signupRes.body.user.email === 'testuser1@example.com', 'POST /auth/signup creates user and returns JWT');
    const token1 = signupRes.body.token;

    // 5. Test Signup - Duplicate Email
    const duplicateSignup = await request('POST', '/auth/signup', {
      email: 'testuser1@example.com',
      password: 'password12345'
    });
    assert(duplicateSignup.status === 400 && duplicateSignup.body.error.code === 'EMAIL_EXISTS', 'POST /auth/signup rejects duplicate email');

    // 6. Test Login - Success
    const loginRes = await request('POST', '/auth/login', {
      email: 'testuser1@example.com',
      password: 'password12345'
    });
    assert(loginRes.status === 200 && loginRes.body.token, 'POST /auth/login returns JWT on valid credentials');

    // 7. Test Login - Invalid credentials
    const badLoginRes = await request('POST', '/auth/login', {
      email: 'testuser1@example.com',
      password: 'wrongpassword'
    });
    assert(badLoginRes.status === 401 && badLoginRes.body.error.code === 'INVALID_CREDENTIALS', 'POST /auth/login returns 401 on bad password');

    // 8. Test GET /auth/me with Bearer token
    const meRes = await request('GET', '/auth/me', null, token1);
    assert(meRes.status === 200 && meRes.body.user.email === 'testuser1@example.com', 'GET /auth/me returns user profile with auth header');

    // 9. Create User 2 for Ownership Isolation tests
    const user2Signup = await request('POST', '/auth/signup', {
      email: 'testuser2@example.com',
      password: 'password12345'
    });
    const token2 = user2Signup.body.token;

    // 10. Create Tasks for User 1
    const task1 = await request('POST', '/tasks', {
      title: 'First User 1 Task',
      description: 'Test description 1',
      status: 'Todo',
      priority: 'High',
      dueDate: new Date().toISOString()
    }, token1);
    assert(task1.status === 201 && task1.body.title === 'First User 1 Task', 'POST /tasks creates task');
    const taskId1 = task1.body._id;

    const task2 = await request('POST', '/tasks', {
      title: 'Second Task in progress',
      description: 'Test description 2',
      status: 'In Progress',
      priority: 'Medium'
    }, token1);
    assert(task2.status === 201, 'POST /tasks creates second task');

    // 11. List tasks with filters & pagination
    const listRes = await request('GET', '/tasks?page=1&limit=10&status=Todo', null, token1);
    assert(listRes.status === 200 && listRes.body.tasks.length === 1 && listRes.body.totalCount === 1, 'GET /tasks filters by status');

    const searchRes = await request('GET', '/tasks?search=progress', null, token1);
    assert(searchRes.status === 200 && searchRes.body.tasks.length === 1, 'GET /tasks searches by title regex');

    // 12. Toggle Complete (PATCH /:id/complete)
    const toggleComplete = await request('PATCH', `/tasks/${taskId1}/complete`, null, token1);
    assert(toggleComplete.status === 200 && toggleComplete.body.status === 'Done' && toggleComplete.body.completedAt !== null, 'PATCH /tasks/:id/complete sets status to Done and records completedAt');

    // 13. Test Analytics /summary
    const summaryRes = await request('GET', '/tasks/analytics/summary', null, token1);
    assert(summaryRes.status === 200 && summaryRes.body.total === 2 && summaryRes.body.completed === 1 && summaryRes.body.completionPercentage === 50, 'GET /tasks/analytics/summary computes total, completed, and completion percentage via aggregation');

    // 14. Test Analytics /daily
    const dailyRes = await request('GET', '/tasks/analytics/daily?days=7', null, token1);
    assert(dailyRes.status === 200 && Array.isArray(dailyRes.body) && dailyRes.body.length === 7, 'GET /tasks/analytics/daily returns 7-day continuous array');

    // 15. Ownership Isolation: User 2 attempting to update or delete User 1 task
    const forbiddenUpdate = await request('PUT', `/tasks/${taskId1}`, { title: 'Hacked title' }, token2);
    assert(forbiddenUpdate.status === 404, 'PUT /tasks/:id verifies task belongs to req.userId before updating');

    const forbiddenDelete = await request('DELETE', `/tasks/${taskId1}`, null, token2);
    assert(forbiddenDelete.status === 404, 'DELETE /tasks/:id verifies task belongs to req.userId before deleting');

    // 16. Delete Task (User 1)
    const deleteRes = await request('DELETE', `/tasks/${taskId1}`, null, token1);
    assert(deleteRes.status === 200, 'DELETE /tasks/:id successfully deletes task for owner');

    console.log(`\nFinal Results: ${passed} passed, ${failed} failed.`);
  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    if (server) server.close();
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
    if (mongod) await mongod.stop();
  }
};

runTests();
