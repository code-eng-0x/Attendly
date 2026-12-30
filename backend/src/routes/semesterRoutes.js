import { Router } from 'express';
import { z } from 'zod';
import { createSemester, deleteSemester, listSemesters, updateSemester } from '../controllers/semesterController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { dateSchema } from '../utils/validation.js';

const router = Router();
const body = z.object({
  name: z.string().trim().min(1).max(100),
  startDate: dateSchema,
  endDate: dateSchema,
  isCurrent: z.boolean()
}).strict().refine((value) => value.endDate >= value.startDate, 'End date must be on or after start date.');
router.use(requireAuth);
router.get('/', listSemesters);
router.post('/', validateBody(body), createSemester);
router.put('/:id', validateBody(body), updateSemester);
router.delete('/:id', deleteSemester);

export default router;
