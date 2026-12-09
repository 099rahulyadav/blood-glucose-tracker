import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getDailyReport, getMonthToDateReport, getPreviousMonthlyReport } from '../services/reportService.js';
import { validationError } from '../utils/errors.js';
import { isValidDateString } from '../utils/dates.js';

export const reportRouter = Router();

reportRouter.use(requireAuth);

function requireDate(queryDate) {
  if (!queryDate || !isValidDateString(queryDate)) {
    throw validationError(['Please choose a valid report date.']);
  }
  return queryDate;
}

reportRouter.get('/daily', async (req, res) => {
  res.json({ report: await getDailyReport(req.user.id, requireDate(req.query.date)) });
});

reportRouter.get('/month-to-date', async (req, res) => {
  res.json({ report: await getMonthToDateReport(req.user.id, requireDate(req.query.date)) });
});

reportRouter.get('/monthly', async (req, res) => {
  res.json({ report: await getPreviousMonthlyReport(req.user.id, requireDate(req.query.date)) });
});
