import { Router } from 'express';
import { createReading, deleteReading, listReadings, updateReading } from '../services/readingService.js';
import { requireAuth } from '../middleware/auth.js';

export const readingRouter = Router();

readingRouter.use(requireAuth);

readingRouter.get('/', async (req, res) => {
  res.json(await listReadings(req.user.id, req.query));
});

readingRouter.post('/', async (req, res) => {
  const reading = await createReading(req.user.id, req.body || {});
  res.status(201).json({ reading });
});

readingRouter.put('/:id', async (req, res) => {
  const reading = await updateReading(req.user.id, Number(req.params.id), req.body || {});
  res.json({ reading });
});

readingRouter.delete('/:id', async (req, res) => {
  await deleteReading(req.user.id, Number(req.params.id));
  res.status(204).end();
});
