import { Router } from 'express';
import { getUserById, loginUser, registerUser } from '../services/userService.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const result = await registerUser(req.body || {});
  res.status(201).json(result);
});

authRouter.post('/login', async (req, res) => {
  const result = await loginUser(req.body || {});
  res.json(result);
});

authRouter.get('/me', requireAuth, async (req, res) => {
  res.json({ user: await getUserById(req.user.id) });
});
