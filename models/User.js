// models/User.js
const crypto = require('crypto');

class User {
  constructor(email, password) {
    this.id = crypto.randomUUID();
    this.email = email;
    this.password = password; // Should be hashed before passing to constructor or in a static method
    this.createdAt = new Date().toISOString();
  }

  static validate(user) {
    if (!user.email || !user.password) {
      throw new Error('Email and password are required');
    }
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(user.email)) {
      throw new Error('Invalid email format');
    }
  }
}

module.exports = User;
