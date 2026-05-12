// routes/taskRoutes.js
const express = require('express');
const router = express.Router();
const { 
  createTask, 
  getTasksList, 
  getTask, 
  updateTask, 
  deleteTask, 
  toggleComplete 
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { validateTask } = require('../middleware/validationMiddleware');

// All routes are protected
router.use(protect);

router.route('/')
  .post(validateTask, createTask)
  .get(getTasksList);

router.route('/:id')
  .get(getTask)
  .put(validateTask, updateTask)
  .delete(deleteTask);

router.patch('/:id/complete', toggleComplete);

module.exports = router;
