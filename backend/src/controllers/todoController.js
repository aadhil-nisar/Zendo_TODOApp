const Todo = require('../models/Todo');

// GET /api/todos
const getAllTodos = async (req, res, next) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json({ success: true, data: todos, count: todos.length });
  } catch (err) {
    next(err);
  }
};

// POST /api/todos
const createTodo = async (req, res, next) => {
  try {
    const { title, description, priority, due_date } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    const todo = await Todo.create({
      title: title.trim(),
      description: description?.trim() || '',
      priority: priority || 'medium',
      due_date: due_date || null,
      status: 'active'
    });

    res.status(201).json({ success: true, data: todo });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    next(err);
  }
};

// PUT /api/todos/:id
const updateTodo = async (req, res, next) => {
  try {
    const { title, description, priority, due_date, status } = req.body;

    if (title !== undefined && title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Title cannot be empty'
      });
    }

    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description.trim();
    if (priority !== undefined) updates.priority = priority;
    if (due_date !== undefined) updates.due_date = due_date;
    if (status !== undefined) updates.status = status;

    const todo = await Todo.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }

    res.json({ success: true, data: todo });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    if (err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid todo ID'
      });
    }

    next(err);
  }
};

// PATCH /api/todos/:id/done
const toggleDone = async (req, res, next) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }

    todo.status = todo.status === 'completed' ? 'active' : 'completed';
    await todo.save();

    res.json({ success: true, data: todo });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid todo ID'
      });
    }
    next(err);
  }
};

// DELETE /api/todos/:id
const deleteTodo = async (req, res, next) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      });
    }

    res.json({
      success: true,
      message: 'Todo deleted successfully',
      data: todo
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid todo ID'
      });
    }
    next(err);
  }
};

module.exports = {
  getAllTodos,
  createTodo,
  updateTodo,
  toggleDone,
  deleteTodo
};