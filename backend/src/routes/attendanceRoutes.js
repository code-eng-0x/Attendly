import { Router } from 'express';
import { z } from 'zod';
import { attendanceSummary, deleteAttendance, listAttendance, updateAttendance, upsertAttendance } from '../controllers/attendanceController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { dateSchema, idSchema } from '../utils/validation.js';

const router = Router();
const body = z.object({
  subjectId: idSchema,
  timetableSlotId: idSchema.optional().nullable(),
  classDate: dateSchema,
  status: z.enum(['present', 'absent', 'cancelled']),
  note: z.string().trim().max(500).optional().nullable()
}).strict();
router.use(requireAuth);
router.get('/', listAttendance);
router.get('/summary', attendanceSummary);
router.post('/', validateBody(body), upsertAttendance);
router.put('/:id', validateBody(body), updateAttendance);
router.delete('/:id', deleteAttendance);

export default router;
