// controllers/taskController.js
const { getTasks, saveTasks } = require('../config/db');
const Task = require('../models/Task');
const { AppError, catchAsync } = require('../utils/helpers');

// @desc    Create new task
// @route   POST /api/tasks
const createTask = catchAsync(async (req, res, next) => {
  const { title, description, completed } = req.body;

  const tasks = getTasks();
  const newTask = new Task(req.user.id, title, description, completed);
  
  tasks.push(newTask);
  saveTasks(tasks);

  res.status(201).json({
    status: 'success',
    data: newTask
  });
});

// @desc    Get all user tasks
// @route   GET /api/tasks
const getTasksList = catchAsync(async (req, res, next) => {
  let userTasks = getTasks().filter(t => t.userId === req.user.id);

  // 1. Filtering
  if (req.query.completed !== undefined) {
    const isCompleted = req.query.completed === 'true';
    userTasks = userTasks.filter(t => t.completed === isCompleted);
  }

  // 2. Search
  if (req.query.search) {
    const search = req.query.search.toLowerCase();
    userTasks = userTasks.filter(t => 
      (t.title && t.title.toLowerCase().includes(search)) || 
      (t.description && t.description.toLowerCase().includes(search))
    );
  }

  // 3. Sorting
  if (req.query.sortBy) {
    const sortBy = req.query.sortBy;
    const order = req.query.order === 'desc' ? -1 : 1;
    
    userTasks.sort((a, b) => {
      if (a[sortBy] < b[sortBy]) return -1 * order;
      if (a[sortBy] > b[sortBy]) return 1 * order;
      return 0;
    });
  } else {
    // Default sort by createdAt desc
    userTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // 4. Pagination
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = userTasks.length;
  const paginatedTasks = userTasks.slice(skip, skip + limit);

  res.json({
    status: 'success',
    results: paginatedTasks.length,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    },
    data: paginatedTasks
  });
});

// @desc    Get single task
// @route   GET /api/tasks/:id
const getTask = catchAsync(async (req, res, next) => {
  const tasks = getTasks();
  const task = tasks.find(t => t.id === req.params.id);

  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  // Ownership check
  if (task.userId !== req.user.id) {
    return next(new AppError('Not authorized to access this task', 403));
  }

  res.json({
    status: 'success',
    data: task
  });
});

// @desc    Update task
// @route   PUT /api/tasks/:id
const updateTask = catchAsync(async (req, res, next) => {
  const { title, description, completed } = req.body;
  const tasks = getTasks();
  const index = tasks.findIndex(t => t.id === req.params.id);

  if (index === -1) {
    return next(new AppError('Task not found', 404));
  }

  // Ownership check
  if (tasks[index].userId !== req.user.id) {
    return next(new AppError('Not authorized to update this task', 403));
  }

  // Update fields
  if (title !== undefined) tasks[index].title = title;
  if (description !== undefined) tasks[index].description = description;
  if (completed !== undefined) tasks[index].completed = completed;
  
  tasks[index].updatedAt = new Date().toISOString();

  saveTasks(tasks);
  res.json({
    status: 'success',
    data: tasks[index]
  });
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
const deleteTask = catchAsync(async (req, res, next) => {
  const tasks = getTasks();
  const task = tasks.find(t => t.id === req.params.id);

  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  // Ownership check
  if (task.userId !== req.user.id) {
    return next(new AppError('Not authorized to delete this task', 403));
  }

  const filteredTasks = tasks.filter(t => t.id !== req.params.id);
  saveTasks(filteredTasks);

  res.json({
    status: 'success',
    message: 'Task removed'
  });
});

// @desc    Toggle completion
// @route   PATCH /api/tasks/:id/complete
const toggleComplete = catchAsync(async (req, res, next) => {
  const tasks = getTasks();
  const index = tasks.findIndex(t => t.id === req.params.id);

  if (index === -1) {
    return next(new AppError('Task not found', 404));
  }

  // Ownership check
  if (tasks[index].userId !== req.user.id) {
    return next(new AppError('Not authorized to modify this task', 403));
  }

  tasks[index].completed = !tasks[index].completed;
  tasks[index].updatedAt = new Date().toISOString();

  saveTasks(tasks);
  res.json({
    status: 'success',
    data: tasks[index]
  });
});

module.exports = {
  createTask,
  getTasksList,
  getTask,
  updateTask,
  deleteTask,
  toggleComplete
};
