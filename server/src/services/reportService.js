import { query } from '../db/pool.js';
import { monthToDateRange, previousMonthRange } from '../utils/dates.js';

async function readingStats(userId, startDate, endDate) {
  const result = await query(
    `SELECT COUNT(*)::int AS count,
            MIN(value)::int AS lowest,
            MAX(value)::int AS highest,
            ROUND(AVG(value)::numeric, 1)::float AS average
     FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
    [userId, startDate, endDate],
  );
  const stats = result.rows[0];
  return {
    count: stats.count,
    highest: stats.count ? stats.highest : null,
    lowest: stats.count ? stats.lowest : null,
    average: stats.count ? stats.average : null,
  };
}

async function buildReport(userId, startDate, endDate, includeReadings = false) {
  const report = {
    startDate,
    endDate,
    stats: await readingStats(userId, startDate, endDate),
  };

  if (includeReadings) {
    const readings = await query(
      `SELECT id, reading_date::text, slot, value
       FROM readings
       WHERE user_id = $1 AND reading_date = $2
       ORDER BY CASE slot
         WHEN 'Morning (fasting)' THEN 1
         WHEN 'After breakfast' THEN 2
         WHEN 'After lunch' THEN 3
         WHEN 'After dinner' THEN 4
       END`,
      [userId, startDate],
    );
    report.readings = readings.rows;
  }

  return report;
}

export function getDailyReport(userId, date) {
  return buildReport(userId, date, date, true);
}

export function getMonthToDateReport(userId, date) {
  const { startDate, endDate } = monthToDateRange(date);
  return buildReport(userId, startDate, endDate);
}

export function getPreviousMonthlyReport(userId, date) {
  const { startDate, endDate } = previousMonthRange(date);
  return buildReport(userId, startDate, endDate);
}
