import { Router } from 'express';
import { z } from 'zod';
import { createSubject, deleteSubject, listSubjects, updateSubject } from '../controllers/subjectController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { colorSchema, idSchema } from '../utils/validation.js';

const router = Router();
const body = z.object({
  semesterId: idSchema,
  name: z.string().trim().min(1).max(120),
  code: z.string().trim().max(30).optional().nullable(),
  targetPercentage: z.number().gt(0).max(100),
  color: colorSchema
}).strict();
router.use(requireAuth);
router.get('/', listSubjects);
router.post('/', validateBody(body), createSubject);
router.put('/:id', validateBody(body), updateSubject);
router.delete('/:id', deleteSubject);

export default router;
