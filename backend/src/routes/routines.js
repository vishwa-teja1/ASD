import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const routineSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(500).optional().default(''),
  scheduledTime: z.string().min(1).max(40),
  icon: z.string().max(40).optional().default('calendar'),
  completionStatus: z.boolean().optional().default(false),
});

const updateRoutineSchema = routineSchema.partial();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      'SELECT id, title, description, scheduled_time, icon, completion_status, created_at FROM routines WHERE user_id = $1 ORDER BY scheduled_time ASC',
      [req.user.id]
    );
    return res.json(
      rows.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        scheduledTime: r.scheduled_time,
        icon: r.icon,
        completionStatus: Boolean(r.completion_status),
        createdAt: r.created_at,
      }))
    );
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = routineSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid routine data', details: parsed.error.flatten() });
    }
    const id = crypto.randomUUID();
    const { title, description, scheduledTime, icon, completionStatus } = parsed.data;
    await query(
      'INSERT INTO routines (id, user_id, title, description, scheduled_time, icon, completion_status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [id, req.user.id, title, description, scheduledTime, icon, completionStatus]
    );
    return res.status(201).json({
      id,
      title,
      description,
      scheduledTime,
      icon,
      completionStatus,
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const parsed = updateRoutineSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid routine update' });
    }
    const existing = await query(
      'SELECT id, title, description, scheduled_time, icon, completion_status FROM routines WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Routine not found' });
    }
    const cur = existing[0];
    const nextTitle = parsed.data.title ?? cur.title;
    const nextDesc = parsed.data.description ?? cur.description;
    const nextTime = parsed.data.scheduledTime ?? cur.scheduled_time;
    const nextIcon = parsed.data.icon ?? cur.icon;
    const nextDone = parsed.data.completionStatus ?? Boolean(cur.completion_status);

    await query(
      'UPDATE routines SET title = $1, description = $2, scheduled_time = $3, icon = $4, completion_status = $5 WHERE id = $6 AND user_id = $7',
      [nextTitle, nextDesc, nextTime, nextIcon, nextDone, req.params.id, req.user.id]
    );

    return res.json({
      id: req.params.id,
      title: nextTitle,
      description: nextDesc,
      scheduledTime: nextTime,
      icon: nextIcon,
      completionStatus: nextDone,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const existing = await query(
      'SELECT id FROM routines WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Routine not found' });
    }
    await query('DELETE FROM routines WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
