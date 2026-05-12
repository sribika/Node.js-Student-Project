// middleware/validationMiddleware.js
const { AppError } = require('../utils/helpers');

const validateRegister = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return next(new AppError('Please provide a valid email address', 400));
  }

  if (password.length < 6) {
    return next(new AppError('Password must be at least 6 characters long', 400));
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  next();
};

const validateTask = (req, res, next) => {
  const { title } = req.body;

  if (!title || title.trim().length === 0) {
    return next(new AppError('Task title is required', 400));
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateTask
};
