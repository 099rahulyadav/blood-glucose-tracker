import { query } from '../db/pool.js';
import { AppError, validationError } from '../utils/errors.js';
import { validateReadingPayload, READING_SLOTS } from '../utils/validation.js';

function slotOrderSql() {
  return `CASE slot
    WHEN 'Morning (fasting)' THEN 1
    WHEN 'After breakfast' THEN 2
    WHEN 'After lunch' THEN 3
    WHEN 'After dinner' THEN 4
  END`;
}

export async function listReadings(userId, { date, page = 1, limit = 20 } = {}) {
  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const params = [userId];
  let where = 'user_id = $1';

  if (date) {
    params.push(date);
    where += ` AND reading_date = $${params.length}`;
  }

  const countResult = await query(`SELECT COUNT(*)::int AS total FROM readings WHERE ${where}`, params);
  const total = countResult.rows[0].total;

  params.push(pageSize, (pageNumber - 1) * pageSize);
  const result = await query(
    `SELECT id, user_id, reading_date::text, slot, value, created_at, updated_at
     FROM readings
     WHERE ${where}
     ORDER BY reading_date DESC, ${slotOrderSql()}
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  return {
    data: result.rows,
    pagination: {
      page: pageNumber,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

async function duplicateExists(userId, data, excludeId) {
  const params = [userId, data.reading_date, data.slot];
  let sql = 'SELECT id FROM readings WHERE user_id = $1 AND reading_date = $2 AND slot = $3';
  if (excludeId) {
    params.push(excludeId);
    sql += ' AND id <> $4';
  }
  const result = await query(sql, params);
  return Boolean(result.rows[0]);
}

async function assertNoDuplicate(userId, data, excludeId) {
  if (await duplicateExists(userId, data, excludeId)) {
    const article = /^[aeiou]/i.test(data.slot) ? 'an' : 'a';
    throw new AppError(409, `You already have ${article} ${data.slot} reading for this date.`);
  }
}

async function assertDailyLimit(userId, date, excludeId) {
  const params = [userId, date];
  let sql = 'SELECT COUNT(*)::int AS count FROM readings WHERE user_id = $1 AND reading_date = $2';
  if (excludeId) {
    params.push(excludeId);
    sql += ' AND id <> $3';
  }
  const result = await query(sql, params);
  if (result.rows[0].count >= READING_SLOTS.length) {
    throw new AppError(400, 'You can add only 4 readings per day.');
  }
}

export async function createReading(userId, payload) {
  const { errors, data } = validateReadingPayload(payload);
  if (errors.length) throw validationError(errors);

  await assertNoDuplicate(userId, data);
  await assertDailyLimit(userId, data.reading_date);

  const result = await query(
    `INSERT INTO readings (user_id, reading_date, slot, value)
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id, reading_date::text, slot, value, created_at, updated_at`,
    [userId, data.reading_date, data.slot, data.value],
  );
  return result.rows[0];
}

export async function updateReading(userId, readingId, payload) {
  const existing = await query(
    'SELECT id, reading_date::text, slot, value FROM readings WHERE id = $1 AND user_id = $2',
    [readingId, userId],
  );
  if (!existing.rows[0]) throw new AppError(404, 'Reading not found.');

  const merged = { ...existing.rows[0], ...payload };
  const { errors, data } = validateReadingPayload(merged);
  if (errors.length) throw validationError(errors);

  await assertNoDuplicate(userId, data, readingId);
  await assertDailyLimit(userId, data.reading_date, readingId);

  const result = await query(
    `UPDATE readings
     SET reading_date = $1, slot = $2, value = $3, updated_at = NOW()
     WHERE id = $4 AND user_id = $5
     RETURNING id, user_id, reading_date::text, slot, value, created_at, updated_at`,
    [data.reading_date, data.slot, data.value, readingId, userId],
  );
  return result.rows[0];
}

export async function deleteReading(userId, readingId) {
  const result = await query('DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id', [
    readingId,
    userId,
  ]);
  if (!result.rows[0]) throw new AppError(404, 'Reading not found.');
}
