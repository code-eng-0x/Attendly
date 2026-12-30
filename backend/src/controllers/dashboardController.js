import { pool } from '../config/db.js';
import { calculateAttendance } from '../utils/attendance.js';
import { asyncHandler } from '../utils/errors.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const [summary, timetable, events] = await Promise.all([
    pool.query(
      `SELECT s.id AS "subjectId", s.name, s.color, s.target_percentage AS "targetPercentage",
        count(a.id) FILTER (WHERE a.status = 'present')::int AS attended,
        count(a.id) FILTER (WHERE a.status IN ('present', 'absent'))::int AS conducted
       FROM subjects s LEFT JOIN attendance a ON a.subject_id = s.id AND a.user_id = s.user_id
       WHERE s.user_id = $1 GROUP BY s.id ORDER BY s.name`,
      [req.user.id]
    ),
    pool.query(
      `SELECT t.id, t.subject_id AS "subjectId", s.name AS "subjectName",
        to_char(t.start_time, 'HH24:MI') AS "startTime",
        to_char(t.end_time, 'HH24:MI') AS "endTime", t.location
       FROM timetable_slots t JOIN subjects s ON s.id = t.subject_id AND s.user_id = t.user_id
       WHERE t.user_id = $1 AND t.day_of_week = EXTRACT(DOW FROM CURRENT_DATE)
       ORDER BY t.start_time`,
      [req.user.id]
    ),
    pool.query(
      `SELECT id, title, event_type AS "eventType", starts_at AS "startsAt", all_day AS "allDay"
       FROM events WHERE user_id = $1 AND starts_at >= date_trunc('day', now())
         AND starts_at < now() + interval '30 days'
       ORDER BY starts_at LIMIT 8`,
      [req.user.id]
    )
  ]);
  const subjects = summary.rows.map((subject) => ({
    ...subject,
    ...calculateAttendance(subject.attended, subject.conducted, Number(subject.targetPercentage))
  }));
  const conducted = subjects.reduce((total, item) => total + item.conducted, 0);
  const attended = subjects.reduce((total, item) => total + item.attended, 0);
  res.json({
    data: {
      overall: {
        attended,
        conducted,
        percentage: conducted ? Number(((attended / conducted) * 100).toFixed(2)) : 0
      },
      subjects,
      warnings: subjects.filter((item) => item.status === 'warning' || item.status === 'below_target'),
      todayTimetable: timetable.rows,
      upcomingEvents: events.rows
    }
  });
});
