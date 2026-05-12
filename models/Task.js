// models/Task.js
const crypto = require('crypto');

class Task {
  constructor(userId, title, description = '', completed = false) {
    this.id = crypto.randomUUID();
    this.userId = userId;
    this.title = title;
    this.description = description;
    this.completed = completed;
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  static validate(task) {
    if (!task.userId || !task.title) {
      throw new Error('User ID and title are required');
    }
  }
}

module.exports = Task;
