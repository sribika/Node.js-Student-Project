// scratch/test-db.js
const { getUsers, saveUsers, getTasks, saveTasks } = require('../config/db');
const User = require('../models/User');
const Task = require('../models/Task');

console.log('--- Testing Data Layer ---');

// Test Users
const users = getUsers();
console.log('Initial users:', users.length);

const newUser = new User('test@example.com', 'hashedpassword');
users.push(newUser);
saveUsers(users);

const updatedUsers = getUsers();
console.log('Users after save:', updatedUsers.length);
console.log('Last user:', updatedUsers[updatedUsers.length - 1]);

// Test Tasks
const tasks = getTasks();
console.log('Initial tasks:', tasks.length);

const newTask = new Task(newUser.id, 'Test Task', 'This is a test');
tasks.push(newTask);
saveTasks(tasks);

const updatedTasks = getTasks();
console.log('Tasks after save:', updatedTasks.length);
console.log('Last task:', updatedTasks[updatedTasks.length - 1]);

console.log('--- Test Completed ---');
