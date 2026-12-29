import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const saveRecordSchema = z.object({
  consentStatus: z.literal(true),
  modelVersion: z.string().min(1).max(40),
  resultReference: z.object({
    probabilityScore: z.number().min(0).max(1),
    aq10TotalScore: z.number().int().min(0).max(10),
    screeningBand: z.string().min(1).max(60),
  }),
});

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      'SELECT id, consent_status, model_version, screening_date, result_reference FROM screening_records WHERE user_id = $1 ORDER BY screening_date DESC',
      [req.user.id]
    );
    return res.json(
      rows.map((r) => ({
        id: r.id,
        consentStatus: Boolean(r.consent_status),
        modelVersion: r.model_version,
        screeningDate: r.screening_date,
        resultReference:
          typeof r.result_reference === 'string'
            ? JSON.parse(r.result_reference)
            : r.result_reference,
      }))
    );
  } catch (err) {
    return next(err);
  }
});

router.post('/history', requireAuth, async (req, res, next) => {
  try {
    const parsed = saveRecordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Explicit consent (consentStatus: true) and valid resultReference are required to store screening history.',
      });
    }

    const id = crypto.randomUUID();
    const { modelVersion, resultReference } = parsed.data;
    await query(
      'INSERT INTO screening_records (id, user_id, consent_status, model_version, result_reference) VALUES ($1, $2, $3, $4, $5)',
      [id, req.user.id, true, modelVersion, JSON.stringify(resultReference)]
    );

    return res.status(201).json({
      id,
      consentStatus: true,
      modelVersion,
      resultReference,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/history/:id', requireAuth, async (req, res, next) => {
  try {
    const existing = await query(
      'SELECT id FROM screening_records WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Screening record not found' });
    }
    await query('DELETE FROM screening_records WHERE id = $1 AND user_id = $2', [
      req.params.id,
      req.user.id,
    ]);
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/history', requireAuth, async (req, res, next) => {
  try {
    await query('DELETE FROM screening_records WHERE user_id = $1', [req.user.id]);
    return res.json({ deletedAll: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
