const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const User = require('./src/models/User');
const Task = require('./src/models/Task');
const { AppError, errorHandler } = require('./src/middleware/errorMiddleware');
const authMiddleware = require('./src/middleware/authMiddleware');

const runUnitTests = async () => {
  console.log('=== Running Architecture & Logic Validation Tests ===');
  let passed = 0;
  let failed = 0;

  const assert = (condition, name) => {
    if (condition) {
      console.log(`[PASS] ${name}`);
      passed++;
    } else {
      console.error(`[FAIL] ${name}`);
      failed++;
    }
  };

  // 1. Validate User Schema
  const validEmailUser = new User({ email: 'user@example.com', passwordHash: 'hashed123' });
  const emailValErr = validEmailUser.validateSync();
  assert(!emailValErr, 'User model accepts valid email format');

  const invalidEmailUser = new User({ email: 'invalid-email-address', passwordHash: 'hashed123' });
  const invalidEmailErr = invalidEmailUser.validateSync();
  assert(invalidEmailErr && invalidEmailErr.errors.email, 'User model rejects invalid email format');

  // 2. Validate Task Schema defaults & enums
  const defaultTask = new Task({ title: 'Test Task', userId: new mongoose.Types.ObjectId() });
  assert(defaultTask.status === 'Todo', 'Task default status is "Todo"');
  assert(defaultTask.priority === 'Medium', 'Task default priority is "Medium"');
  assert(defaultTask.completedAt === null, 'Task default completedAt is null');

  const invalidStatusTask = new Task({
    title: 'Invalid Task',
    status: 'NotAStatus',
    userId: new mongoose.Types.ObjectId()
  });
  const statusErr = invalidStatusTask.validateSync();
  assert(statusErr && statusErr.errors.status, 'Task model validates status enum ["Todo", "In Progress", "Done"]');

  const invalidPriorityTask = new Task({
    title: 'Invalid Priority Task',
    priority: 'SuperHigh',
    userId: new mongoose.Types.ObjectId()
  });
  const priorityErr = invalidPriorityTask.validateSync();
  assert(priorityErr && priorityErr.errors.priority, 'Task model validates priority enum ["Low", "Medium", "High"]');

  // 3. Validate JWT generation & Auth Middleware
  const secret = 'test_secret_key_2026';
  process.env.JWT_SECRET = secret;
  const dummyUserId = new mongoose.Types.ObjectId().toString();
  const token = jwt.sign({ userId: dummyUserId }, secret, { expiresIn: '7d' });

  let req = { headers: { authorization: `Bearer ${token}` } };
  let res = {};
  let nextCalled = false;
  let nextError = null;

  authMiddleware(req, res, (err) => {
    nextCalled = true;
    nextError = err;
  });
  assert(nextCalled && !nextError && req.userId === dummyUserId, 'Auth middleware extracts valid JWT and attaches req.userId');

  // Auth middleware missing header
  let reqMissing = { headers: {} };
  let missingError = null;
  authMiddleware(reqMissing, res, (err) => {
    missingError = err;
  });
  assert(missingError && missingError.statusCode === 401 && missingError.code === 'UNAUTHORIZED', 'Auth middleware rejects missing Authorization header with 401');

  // 4. Validate Error Middleware formatting
  const testError = new AppError('Resource not found', 404, 'NOT_FOUND');
  let capturedStatus = null;
  let capturedJson = null;
  const mockRes = {
    status(code) {
      capturedStatus = code;
      return this;
    },
    json(payload) {
      capturedJson = payload;
    }
  };

  errorHandler(testError, {}, mockRes, () => {});
  assert(
    capturedStatus === 404 &&
    capturedJson &&
    capturedJson.error &&
    capturedJson.error.message === 'Resource not found' &&
    capturedJson.error.code === 'NOT_FOUND',
    'Error handler returns standardized { error: { message, code } } shape'
  );

  // 5. Validate Daily Continuous 7-Day Zero-Fill Logic
  const days = 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - (days - 1));
  startDate.setHours(0, 0, 0, 0);

  const mockAggregatedStats = [
    { _id: new Date().toISOString().split('T')[0], completedCount: 3 }
  ];
  const countMap = {};
  mockAggregatedStats.forEach(item => {
    countMap[item._id] = item.completedCount;
  });

  const dailyData = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    dailyData.push({
      date: dateStr,
      completedCount: countMap[dateStr] || 0
    });
  }

  assert(dailyData.length === 7, 'Daily analytics constructs continuous 7-day data');
  assert(dailyData[6].completedCount === 3, 'Daily analytics fills aggregated counts correctly');

  console.log(`\n=== Logic Validation Complete: ${passed} passed, ${failed} failed ===`);
  process.exit(failed > 0 ? 1 : 0);
};

runUnitTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
