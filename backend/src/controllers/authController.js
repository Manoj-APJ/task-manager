const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError, asyncHandler } = require('../middleware/errorMiddleware');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'dev_jwt_secret_task_manager_key_2026',
    { expiresIn: '7d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/signup
const signup = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!email || !emailRegex.test(email.trim())) {
    return next(new AppError('Please provide a valid email address', 400, 'INVALID_EMAIL'));
  }

  if (!password || password.length < 8) {
    return next(new AppError('Password must be at least 8 characters long', 400, 'INVALID_PASSWORD'));
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return next(new AppError('An account with this email already exists', 400, 'EMAIL_EXISTS'));
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    name: name ? name.trim() : '',
    email: normalizedEmail,
    passwordHash
  });

  const token = generateToken(user._id);

  res.status(201).json({
    token,
    user: {
      id: user._id,
      name: user.name || '',
      email: user.email,
      createdAt: user.createdAt
    }
  });
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400, 'MISSING_CREDENTIALS'));
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    return next(new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS'));
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return next(new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS'));
  }

  const token = generateToken(user._id);

  res.status(200).json({
    token,
    user: {
      id: user._id,
      name: user.name || '',
      email: user.email,
      createdAt: user.createdAt
    }
  });
});

// @desc    Get current user profile
// @route   GET /api/auth/me
const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.userId).select('-passwordHash');
  if (!user) {
    return next(new AppError('User not found', 404, 'NOT_FOUND'));
  }
  res.status(200).json({
    user: {
      id: user._id,
      name: user.name || '',
      email: user.email,
      createdAt: user.createdAt
    }
  });
});

module.exports = {
  signup,
  login,
  getMe
};
