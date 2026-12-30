import { pool } from '../config/db.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { dateSchema, parse, parseId } from '../utils/validation.js';

const fields = `id, title, description, event_type AS "eventType", starts_at AS "startsAt",
  ends_at AS "endsAt", all_day AS "allDay", color`;

export const listEvents = asyncHandler(async (req, res) => {
  const values = [req.user.id];
  let filter = '';
  for (const key of ['from', 'to']) {
    if (req.query[key]) {
      try {
        parse(dateSchema, req.query[key]);
      } catch {
        throw new AppError(400, 'VALIDATION_ERROR', `${key} must be a valid YYYY-MM-DD date.`);
      }
    }
  }
  if (req.query.from) { values.push(req.query.from); filter += ` AND starts_at >= $${values.length}::date`; }
  if (req.query.to) { values.push(req.query.to); filter += ` AND starts_at < ($${values.length}::date + interval '1 day')`; }
  const result = await pool.query(
    `SELECT ${fields} FROM events WHERE user_id = $1${filter} ORDER BY starts_at`,
    values
  );
  res.json({ data: result.rows });
});

export const createEvent = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `INSERT INTO events (user_id, title, description, event_type, starts_at, ends_at, all_day, color)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING ${fields}`,
    [req.user.id, req.body.title.trim(), req.body.description?.trim() || null,
      req.body.eventType, req.body.startsAt, req.body.endsAt || null,
      req.body.allDay, req.body.color]
  );
  res.status(201).json({ data: result.rows[0] });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `UPDATE events SET title = $1, description = $2, event_type = $3, starts_at = $4,
     ends_at = $5, all_day = $6, color = $7, updated_at = now()
     WHERE id = $8 AND user_id = $9 RETURNING ${fields}`,
    [req.body.title.trim(), req.body.description?.trim() || null, req.body.eventType,
      req.body.startsAt, req.body.endsAt || null, req.body.allDay, req.body.color,
      parseId(req.params.id), req.user.id]
  );
  if (!result.rowCount) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Event not found.' } });
  res.json({ data: result.rows[0] });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const result = await pool.query('DELETE FROM events WHERE id = $1 AND user_id = $2', [
    parseId(req.params.id), req.user.id
  ]);
  if (!result.rowCount) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Event not found.' } });
  res.status(204).end();
});
