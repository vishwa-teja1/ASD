import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const taskSchema = z.object({
  routineId: z.string().uuid().nullable().optional(),
  taskName: z.string().min(1).max(160),
  completionStatus: z.boolean().optional().default(false),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      'SELECT id, routine_id, task_name, completion_status, created_at FROM tasks WHERE user_id = $1 ORDER BY created_at ASC',
      [req.user.id]
    );
    return res.json(
      rows.map((t) => ({
        id: t.id,
        routineId: t.routine_id,
        taskName: t.task_name,
        completionStatus: Boolean(t.completion_status),
        createdAt: t.created_at,
      }))
    );
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = taskSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid task data' });
    }
    const id = crypto.randomUUID();
    const { routineId = null, taskName, completionStatus } = parsed.data;
    await query(
      'INSERT INTO tasks (id, user_id, routine_id, task_name, completion_status) VALUES ($1, $2, $3, $4, $5)',
      [id, req.user.id, routineId, taskName, completionStatus]
    );
    return res.status(201).json({ id, routineId, taskName, completionStatus });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const parsed = taskSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid task update' });
    }
    const existing = await query(
      'SELECT id, routine_id, task_name, completion_status FROM tasks WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    const cur = existing[0];
    const nextName = parsed.data.taskName ?? cur.task_name;
    const nextDone = parsed.data.completionStatus ?? Boolean(cur.completion_status);
    await query(
      'UPDATE tasks SET task_name = $1, completion_status = $2 WHERE id = $3 AND user_id = $4',
      [nextName, nextDone, req.params.id, req.user.id]
    );
    return res.json({
      id: req.params.id,
      routineId: cur.routine_id,
      taskName: nextName,
      completionStatus: nextDone,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const existing = await query('SELECT id FROM tasks WHERE id = $1 AND user_id = $2', [
      req.params.id,
      req.user.id,
    ]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    await query('DELETE FROM tasks WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
