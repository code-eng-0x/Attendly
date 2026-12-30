import { Router } from 'express';
import { z } from 'zod';
import { changePassword, getAccount, updateAccount } from '../controllers/accountController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);
router.get('/', getAccount);
router.patch('/', validateBody(z.object({ name: z.string().trim().min(1).max(100) }).strict()), updateAccount);
router.patch('/password', validateBody(z.object({
  currentPassword: z.string().min(1).max(72),
  newPassword: z.string().min(8).max(72)
}).strict()), changePassword);

export default router;
