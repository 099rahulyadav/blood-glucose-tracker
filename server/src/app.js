import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { authRouter } from './routes/authRoutes.js';
import { readingRouter } from './routes/readingRoutes.js';
import { reportRouter } from './routes/reportRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/readings', readingRouter);
  app.use('/api/reports', reportRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
