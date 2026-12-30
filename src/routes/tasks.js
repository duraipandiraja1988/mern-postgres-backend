const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/tasks
router.get('/', async (req, res) => {
  const result = await pool.query(
    'SELECT id, title, completed, created_at FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
    [req.user.id]
  );
  res.json(result.rows);
});

// POST /api/tasks
router.post('/', async (req, res) => {
  const { title } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ message: 'Task title is required' });
  }
  const result = await pool.query(
    'INSERT INTO tasks (user_id, title) VALUES ($1, $2) RETURNING id, title, completed, created_at',
    [req.user.id, title.trim()]
  );
  res.status(201).json(result.rows[0]);
});

// PUT /api/tasks/:id
router.put('/:id', async (req, res) => {
  const { title, completed } = req.body;
  const result = await pool.query(
    `UPDATE tasks SET title = COALESCE($1, title),
       completed = COALESCE($2, completed), updated_at = NOW()
     WHERE id = $3 AND user_id = $4
     RETURNING id, title, completed, created_at`,
    [title ?? null, completed ?? null, req.params.id, req.user.id]
  );
  if (result.rows.length === 0) {
    return res.status(404).json({ message: 'Task not found' });
  }
  return res.json(result.rows[0]);
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  const result = await pool.query(
    'DELETE FROM tasks WHERE id = $1 AND user_id = $2',
    [req.params.id, req.user.id]
  );
  if (result.rowCount === 0) {
    return res.status(404).json({ message: 'Task not found' });
  }
  return res.json({ message: 'Task deleted' });
});

module.exports = router;
