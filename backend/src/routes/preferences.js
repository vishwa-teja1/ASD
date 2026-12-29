import express from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const preferencesSchema = z.object({
  textSize: z.enum(['small', 'medium', 'large', 'x-large']).optional(),
  theme: z.enum(['light', 'dark', 'high-contrast']).optional(),
  accessibilitySettings: z
    .object({
      reducedMotion: z.boolean().optional(),
      screenReaderHints: z.boolean().optional(),
    })
    .optional(),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      'SELECT text_size, theme, accessibility_settings FROM user_preferences WHERE user_id = $1',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.json({
        textSize: 'medium',
        theme: 'light',
        accessibilitySettings: { reducedMotion: false, screenReaderHints: true },
      });
    }
    const row = rows[0];
    const acc =
      typeof row.accessibility_settings === 'string'
        ? JSON.parse(row.accessibility_settings)
        : row.accessibility_settings;
    return res.json({
      textSize: row.text_size,
      theme: row.theme,
      accessibilitySettings: acc,
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = preferencesSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid preferences payload' });
    }

    const existing = await query(
      'SELECT text_size, theme, accessibility_settings FROM user_preferences WHERE user_id = $1',
      [req.user.id]
    );
    const current = existing[0] || {
      text_size: 'medium',
      theme: 'light',
      accessibility_settings: { reducedMotion: false, screenReaderHints: true },
    };
    const currentAcc =
      typeof current.accessibility_settings === 'string'
        ? JSON.parse(current.accessibility_settings)
        : current.accessibility_settings;

    const nextTextSize = parsed.data.textSize || current.text_size;
    const nextTheme = parsed.data.theme || current.theme;
    const nextAcc = { ...currentAcc, ...(parsed.data.accessibilitySettings || {}) };

    await query(
      'UPDATE user_preferences SET text_size = $1, theme = $2, accessibility_settings = $3 WHERE user_id = $4',
      [nextTextSize, nextTheme, JSON.stringify(nextAcc), req.user.id]
    );

    return res.json({
      textSize: nextTextSize,
      theme: nextTheme,
      accessibilitySettings: nextAcc,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
