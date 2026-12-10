import bcrypt from 'bcrypt';
import { fileURLToPath } from 'node:url';
import { pool, query } from './pool.js';
import { migrate } from './migrate.js';
import { formatDateParts } from '../utils/dates.js';
import { config } from '../config/env.js';

function dateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return formatDateParts(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

const demoReadings = [
  [0, 'Morning (fasting)', 96],
  [0, 'After breakfast', 142],
  [0, 'After lunch', 131],
  [1, 'Morning (fasting)', 101],
  [1, 'After breakfast', 155],
  [1, 'After dinner', 128],
  [2, 'Morning (fasting)', 92],
  [2, 'After lunch', 148],
  [3, 'After breakfast', 166],
  [4, 'Morning (fasting)', 99],
  [4, 'After dinner', 136],
  [7, 'Morning (fasting)', 104],
  [7, 'After breakfast', 151],
  [7, 'After lunch', 143],
  [7, 'After dinner', 119],
  [14, 'Morning (fasting)', 94],
  [14, 'After dinner', 125],
  [33, 'Morning (fasting)', 98],
  [33, 'After lunch', 139],
  [40, 'After breakfast', 158],
];

export async function seed() {
  await migrate();
  const email = 'demo@sweety.app';
  const passwordHash = await bcrypt.hash('Password123!', config.bcryptRounds);

  const userResult = await query(
    `INSERT INTO users (name, email, password_hash, phone, date_of_birth, gender, diabetes_type, diagnosis_year)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name,
       phone = EXCLUDED.phone,
       date_of_birth = EXCLUDED.date_of_birth,
       gender = EXCLUDED.gender,
       diabetes_type = EXCLUDED.diabetes_type,
       diagnosis_year = EXCLUDED.diagnosis_year
     RETURNING id, email`,
    ['Demo Patient', email, passwordHash, '+1 555 010 1234', '1988-04-12', 'female', 'type-2', 2018],
  );
  const user = userResult.rows[0];

  await query('DELETE FROM readings WHERE user_id = $1', [user.id]);
  for (const [daysAgo, slot, value] of demoReadings) {
    await query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
       VALUES ($1, $2, $3, $4)`,
      [user.id, dateDaysAgo(daysAgo), slot, value],
    );
  }

  console.log(`Seeded ${email} with password Password123! and ${demoReadings.length} readings.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    await seed();
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
