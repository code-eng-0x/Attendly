import { Router } from 'express';
import { z } from 'zod';
import { createEvent, deleteEvent, listEvents, updateEvent } from '../controllers/eventController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { colorSchema } from '../utils/validation.js';

const router = Router();
const body = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(1000).optional().nullable(),
  eventType: z.enum(['holiday', 'exam', 'assignment', 'personal']),
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }).optional().nullable(),
  allDay: z.boolean(),
  color: colorSchema
}).strict().refine((value) => !value.endsAt || value.endsAt >= value.startsAt, 'End date must be on or after start date.');
router.use(requireAuth);
router.get('/', listEvents);
router.post('/', validateBody(body), createEvent);
router.put('/:id', validateBody(body), updateEvent);
router.delete('/:id', deleteEvent);

export default router;
