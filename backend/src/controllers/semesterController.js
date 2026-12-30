import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/errors.js';
import { parseId } from '../utils/validation.js';

export const listSemesters = asyncHandler(async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM semesters WHERE user_id = $1 ORDER BY start_date DESC',
    [req.user.id]
  );
  res.json({ data: result.rows });
});

export const createSemester = asyncHandler(async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (req.body.isCurrent) {
      await client.query('UPDATE semesters SET is_current = false WHERE user_id = $1', [req.user.id]);
    }
    const result = await client.query(
      `INSERT INTO semesters (user_id, name, start_date, end_date, is_current)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, req.body.name.trim(), req.body.startDate, req.body.endDate, req.body.isCurrent ?? false]
    );
    await client.query('COMMIT');
    res.status(201).json({ data: result.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

export const updateSemester = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query(
      'SELECT id FROM semesters WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [id, req.user.id]
    );
    if (!existing.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Semester not found.' } });
    }
    if (req.body.isCurrent) {
      await client.query('UPDATE semesters SET is_current = false WHERE user_id = $1 AND id <> $2', [req.user.id, id]);
    }
    const result = await client.query(
      `UPDATE semesters SET name = $1, start_date = $2, end_date = $3,
       is_current = $4, updated_at = now() WHERE id = $5 AND user_id = $6 RETURNING *`,
      [req.body.name.trim(), req.body.startDate, req.body.endDate, req.body.isCurrent, id, req.user.id]
    );
    await client.query('COMMIT');
    res.json({ data: result.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

export const deleteSemester = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const result = await pool.query('DELETE FROM semesters WHERE id = $1 AND user_id = $2', [id, req.user.id]);
  if (!result.rowCount) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Semester not found.' } });
  res.status(204).end();
});
