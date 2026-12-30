import { pool } from '../config/db.js';
import { calculateAttendance } from '../utils/attendance.js';
import { asyncHandler } from '../utils/errors.js';
import { dateSchema, parse, parseId } from '../utils/validation.js';

const fields = `a.id, a.subject_id AS "subjectId", s.name AS "subjectName",
  a.timetable_slot_id AS "timetableSlotId", a.class_date AS "classDate",
  a.status, a.note, a.created_at AS "createdAt"`;
const joins = 'FROM attendance a JOIN subjects s ON s.id = a.subject_id AND s.user_id = a.user_id';

export const listAttendance = asyncHandler(async (req, res) => {
  const values = [req.user.id];
  const filters = ['a.user_id = $1'];
  if (req.query.from) { values.push(parse(dateSchema, req.query.from)); filters.push(`a.class_date >= $${values.length}`); }
  if (req.query.to) { values.push(parse(dateSchema, req.query.to)); filters.push(`a.class_date <= $${values.length}`); }
  if (req.query.subjectId) { values.push(parseId(req.query.subjectId)); filters.push(`a.subject_id = $${values.length}`); }
  const result = await pool.query(
    `SELECT ${fields} ${joins} WHERE ${filters.join(' AND ')} ORDER BY a.class_date DESC, a.created_at DESC`,
    values
  );
  res.json({ data: result.rows });
});

export const upsertAttendance = asyncHandler(async (req, res) => {
  const slotId = req.body.timetableSlotId ?? null;
  const result = await pool.query(
    `INSERT INTO attendance (user_id, subject_id, timetable_slot_id, class_date, status, note)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT DO NOTHING
     RETURNING id`,
    [req.user.id, req.body.subjectId, slotId, req.body.classDate, req.body.status, req.body.note?.trim() || null]
  );
  if (!result.rowCount) {
    const existing = await pool.query(
      `SELECT id FROM attendance WHERE user_id = $1 AND subject_id = $2 AND class_date = $3
       AND timetable_slot_id IS NOT DISTINCT FROM $4`,
      [req.user.id, req.body.subjectId, req.body.classDate, slotId]
    );
    const id = existing.rows[0]?.id;
    if (!id) {
      return res.status(409).json({ error: { code: 'CONFLICT', message: 'Attendance record conflicts with existing data.' } });
    }
    const updated = await pool.query(
      `UPDATE attendance SET status = $1, note = $2, updated_at = now()
       WHERE id = $3 AND user_id = $4 RETURNING id`,
      [req.body.status, req.body.note?.trim() || null, id, req.user.id]
    );
    const row = await pool.query(
      `SELECT ${fields} ${joins} WHERE a.id = $1 AND a.user_id = $2`,
      [updated.rows[0].id, req.user.id]
    );
    return res.json({ data: row.rows[0] });
  }
  const row = await pool.query(
    `SELECT ${fields} ${joins} WHERE a.id = $1 AND a.user_id = $2`,
    [result.rows[0].id, req.user.id]
  );
  res.status(201).json({ data: row.rows[0] });
});

export const updateAttendance = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `UPDATE attendance SET subject_id = $1, timetable_slot_id = $2, class_date = $3,
     status = $4, note = $5, updated_at = now() WHERE id = $6 AND user_id = $7 RETURNING id`,
    [req.body.subjectId, req.body.timetableSlotId ?? null, req.body.classDate, req.body.status,
      req.body.note?.trim() || null, parseId(req.params.id), req.user.id]
  );
  if (!result.rowCount) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Attendance record not found.' } });
  const row = await pool.query(
    `SELECT ${fields} ${joins} WHERE a.id = $1 AND a.user_id = $2`,
    [result.rows[0].id, req.user.id]
  );
  res.json({ data: row.rows[0] });
});

export const deleteAttendance = asyncHandler(async (req, res) => {
  const result = await pool.query('DELETE FROM attendance WHERE id = $1 AND user_id = $2', [
    parseId(req.params.id), req.user.id
  ]);
  if (!result.rowCount) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Attendance record not found.' } });
  res.status(204).end();
});

export const attendanceSummary = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT s.id AS "subjectId", s.name, s.color,
       s.target_percentage AS "targetPercentage",
       count(a.id) FILTER (WHERE a.status = 'present')::int AS attended,
       count(a.id) FILTER (WHERE a.status IN ('present', 'absent'))::int AS conducted
     FROM subjects s LEFT JOIN attendance a ON a.subject_id = s.id AND a.user_id = s.user_id
     WHERE s.user_id = $1 GROUP BY s.id ORDER BY s.name`,
    [req.user.id]
  );
  const data = result.rows.map((subject) => ({
    ...subject,
    ...calculateAttendance(subject.attended, subject.conducted, Number(subject.targetPercentage))
  }));
  res.json({ data });
});
