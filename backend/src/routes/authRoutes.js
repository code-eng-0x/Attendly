import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { login, logout, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false });
const email = z.string().email().max(254);
const password = z.string().min(8).max(72);

router.post('/register', authLimiter, validateBody(z.object({
  name: z.string().trim().min(1).max(100),
  email,
  password
}).strict()), register);
router.post('/login', authLimiter, validateBody(z.object({ email, password }).strict()), login);
router.post('/logout', requireAuth, logout);

export default router;
