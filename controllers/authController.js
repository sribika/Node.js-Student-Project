// controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getUsers, saveUsers } = require('../config/db');
const User = require('../models/User');
const { AppError, catchAsync } = require('../utils/helpers');

const register = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const users = getUsers();

  // Check if user already exists
  if (users.find(u => u.email === email)) {
    return next(new AppError('User already exists', 409));
  }

  // Hash password
  const salt = await bcrypt.genSalt(parseInt(process.env.SALT_ROUNDS) || 10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create and save user
  const newUser = new User(email, hashedPassword);
  users.push(newUser);
  saveUsers(users);

  // Generate JWT
  const token = jwt.sign(
    { id: newUser.id, email: newUser.email },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.status(201).json({
    status: 'success',
    message: 'User registered successfully',
    token,
    user: { id: newUser.id, email: newUser.email }
  });
});

const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const users = getUsers();
  const user = users.find(u => u.email === email);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(new AppError('Invalid email or password', 401));
  }

  // Generate JWT
  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    status: 'success',
    message: 'Login successful',
    token,
    user: { id: user.id, email: user.email }
  });
});

module.exports = {
  register,
  login
};
