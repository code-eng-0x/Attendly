import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/errors.js';
import { parseId } from '../utils/validation.js';

const fields = `id, semester_id AS "semesterId", name, code,
  target_percentage AS "targetPercentage", color, created_at AS "createdAt"`;

export const listSubjects = asyncHandler(async (req, res) => {
  const values = [req.user.id];
  let filter = '';
  if (req.query.semesterId) {
    values.push(parseId(req.query.semesterId));
    filter = ' AND semester_id = $2';
  }
  const result = await pool.query(
    `SELECT ${fields} FROM subjects WHERE user_id = $1${filter} ORDER BY name`,
    values
  );
  res.json({ data: result.rows });
});

export const createSubject = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `INSERT INTO subjects (user_id, semester_id, name, code, target_percentage, color)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${fields}`,
    [req.user.id, req.body.semesterId, req.body.name.trim(), req.body.code?.trim() || null,
      req.body.targetPercentage, req.body.color]
  );
  res.status(201).json({ data: result.rows[0] });
});

export const updateSubject = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const result = await pool.query(
    `UPDATE subjects SET semester_id = $1, name = $2, code = $3, target_percentage = $4,
     color = $5, updated_at = now() WHERE id = $6 AND user_id = $7 RETURNING ${fields}`,
    [req.body.semesterId, req.body.name.trim(), req.body.code?.trim() || null,
      req.body.targetPercentage, req.body.color, id, req.user.id]
  );
  if (!result.rowCount) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Subject not found.' } });
  res.json({ data: result.rows[0] });
});

export const deleteSubject = asyncHandler(async (req, res) => {
  const result = await pool.query('DELETE FROM subjects WHERE id = $1 AND user_id = $2', [
    parseId(req.params.id), req.user.id
  ]);
  if (!result.rowCount) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Subject not found.' } });
  res.status(204).end();
});
