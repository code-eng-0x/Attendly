import { Router } from 'express';
import { z } from 'zod';
import { createTimetableSlot, deleteTimetableSlot, listTimetable, updateTimetableSlot } from '../controllers/timetableController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { idSchema, timeSchema } from '../utils/validation.js';

const router = Router();
const body = z.object({
  subjectId: idSchema,
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: timeSchema,
  endTime: timeSchema,
  location: z.string().trim().max(120).optional().nullable()
}).strict().refine((value) => value.endTime > value.startTime, 'End time must be after start time.');
router.use(requireAuth);
router.get('/', listTimetable);
router.post('/', validateBody(body), createTimetableSlot);
router.put('/:id', validateBody(body), updateTimetableSlot);
router.delete('/:id', deleteTimetableSlot);

export default router;
