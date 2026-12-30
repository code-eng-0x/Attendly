import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/errors.js';
import { parseId } from '../utils/validation.js';

const fields = `t.id, t.subject_id AS "subjectId", s.name AS "subjectName", s.color,
  t.day_of_week AS "dayOfWeek", to_char(t.start_time, 'HH24:MI') AS "startTime",
  to_char(t.end_time, 'HH24:MI') AS "endTime", t.location`;
const joins = 'FROM timetable_slots t JOIN subjects s ON s.id = t.subject_id AND s.user_id = t.user_id';

export const listTimetable = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT ${fields} ${joins} WHERE t.user_id = $1 ORDER BY t.day_of_week, t.start_time`,
    [req.user.id]
  );
  res.json({ data: result.rows });
});

export const createTimetableSlot = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `INSERT INTO timetable_slots (user_id, subject_id, day_of_week, start_time, end_time, location)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [req.user.id, req.body.subjectId, req.body.dayOfWeek, req.body.startTime,
      req.body.endTime, req.body.location?.trim() || null]
  );
  const created = await pool.query(
    `SELECT ${fields} ${joins} WHERE t.id = $1 AND t.user_id = $2`,
    [result.rows[0].id, req.user.id]
  );
  res.status(201).json({ data: created.rows[0] });
});

export const updateTimetableSlot = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `UPDATE timetable_slots SET subject_id = $1, day_of_week = $2, start_time = $3,
     end_time = $4, location = $5, updated_at = now() WHERE id = $6 AND user_id = $7 RETURNING id`,
    [req.body.subjectId, req.body.dayOfWeek, req.body.startTime, req.body.endTime,
      req.body.location?.trim() || null, parseId(req.params.id), req.user.id]
  );
  if (!result.rowCount) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Timetable slot not found.' } });
  const updated = await pool.query(
    `SELECT ${fields} ${joins} WHERE t.id = $1 AND t.user_id = $2`,
    [result.rows[0].id, req.user.id]
  );
  res.json({ data: updated.rows[0] });
});

export const deleteTimetableSlot = asyncHandler(async (req, res) => {
  const result = await pool.query('DELETE FROM timetable_slots WHERE id = $1 AND user_id = $2', [
    parseId(req.params.id), req.user.id
  ]);
  if (!result.rowCount) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Timetable slot not found.' } });
  res.status(204).end();
});
