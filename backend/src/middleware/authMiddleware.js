const jwt = require('jsonwebtoken');
const { AppError } = require('./errorMiddleware');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authorization token required', 401, 'UNAUTHORIZED'));
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return next(new AppError('Authentication token missing', 401, 'UNAUTHORIZED'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_jwt_secret_task_manager_key_2026');
    if (!decoded || !decoded.userId) {
      return next(new AppError('Invalid token payload', 401, 'UNAUTHORIZED'));
    }
    req.userId = decoded.userId;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token has expired. Please log in again.', 401, 'TOKEN_EXPIRED'));
    }
    return next(new AppError('Invalid or malformed authentication token', 401, 'UNAUTHORIZED'));
  }
};

module.exports = authMiddleware;
