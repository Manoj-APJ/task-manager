const mongoose = require('mongoose');
const Task = require('../models/Task');
const { AppError, asyncHandler } = require('../middleware/errorMiddleware');

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = asyncHandler(async (req, res, next) => {
  const { title, description, status, priority, dueDate } = req.body;

  if (!title || !title.trim()) {
    return next(new AppError('Task title is required', 400, 'MISSING_TITLE'));
  }

  const taskData = {
    title: title.trim(),
    description: description ? description.trim() : '',
    userId: req.userId,
    status: status || 'Todo',
    priority: priority || 'Medium',
    dueDate: dueDate ? new Date(dueDate) : null
  };

  if (taskData.status === 'Done') {
    taskData.completedAt = new Date();
  }

  const task = await Task.create(taskData);
  res.status(201).json(task);
});

// @desc    Get paginated and filtered tasks
// @route   GET /api/tasks
const getTasks = asyncHandler(async (req, res, next) => {
  const {
    status,
    priority,
    dueToday,
    search,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    order = 'desc'
  } = req.query;

  const query = { userId: new mongoose.Types.ObjectId(req.userId) };

  if (status && status !== 'All') {
    query.status = status;
  }

  if (priority && priority !== 'All') {
    query.priority = priority;
  }

  if (dueToday === 'true') {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    query.dueDate = { $gte: startOfToday, $lte: endOfToday };
    if (!status || status === 'All') {
      query.status = { $ne: 'Done' };
    }
  }

  if (search && search.trim()) {
    query.title = { $regex: search.trim(), $options: 'i' };
  }

  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (parsedPage - 1) * parsedLimit;

  // Sorting
  const sortOptions = {};
  const sortDirection = order === 'asc' ? 1 : -1;

  if (sortBy === 'dueDate') {
    sortOptions.dueDate = sortDirection;
    sortOptions.createdAt = -1;
  } else if (sortBy === 'priority') {
    sortOptions.priority = sortDirection;
    sortOptions.createdAt = -1;
  } else {
    sortOptions[sortBy] = sortDirection;
  }

  const [tasks, totalCount] = await Promise.all([
    Task.find(query).sort(sortOptions).skip(skip).limit(parsedLimit),
    Task.countDocuments(query)
  ]);

  const totalPages = Math.ceil(totalCount / parsedLimit) || 1;

  res.status(200).json({
    tasks,
    totalCount,
    page: parsedPage,
    totalPages
  });
});

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
const updateTask = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { title, description, status, priority, dueDate } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new AppError('Invalid task ID format', 400, 'INVALID_ID'));
  }

  const task = await Task.findOne({ _id: id, userId: req.userId });

  if (!task) {
    return next(new AppError('Task not found or access denied', 404, 'NOT_FOUND'));
  }

  if (title !== undefined) {
    if (!title.trim()) {
      return next(new AppError('Task title cannot be empty', 400, 'INVALID_TITLE'));
    }
    task.title = title.trim();
  }

  if (description !== undefined) {
    task.description = description ? description.trim() : '';
  }

  if (priority !== undefined) {
    task.priority = priority;
  }

  if (dueDate !== undefined) {
    task.dueDate = dueDate ? new Date(dueDate) : null;
  }

  if (status !== undefined) {
    const prevStatus = task.status;
    task.status = status;

    if (status === 'Done' && prevStatus !== 'Done') {
      task.completedAt = new Date();
    } else if (status !== 'Done' && prevStatus === 'Done') {
      task.completedAt = null;
    }
  }

  await task.save();
  res.status(200).json(task);
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
const deleteTask = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new AppError('Invalid task ID format', 400, 'INVALID_ID'));
  }

  const task = await Task.findOneAndDelete({ _id: id, userId: req.userId });

  if (!task) {
    return next(new AppError('Task not found or access denied', 404, 'NOT_FOUND'));
  }

  res.status(200).json({ message: 'Task deleted successfully', id });
});

// @desc    Toggle task completion status
// @route   PATCH /api/tasks/:id/complete
const toggleTaskComplete = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new AppError('Invalid task ID format', 400, 'INVALID_ID'));
  }

  const task = await Task.findOne({ _id: id, userId: req.userId });

  if (!task) {
    return next(new AppError('Task not found or access denied', 404, 'NOT_FOUND'));
  }

  if (task.status === 'Done') {
    task.status = 'Todo';
    task.completedAt = null;
  } else {
    task.status = 'Done';
    task.completedAt = new Date();
  }

  await task.save();
  res.status(200).json(task);
});

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  toggleTaskComplete
};
