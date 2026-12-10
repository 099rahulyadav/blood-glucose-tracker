import bcrypt from 'bcrypt';
import { query } from '../db/pool.js';
import { AppError, validationError } from '../utils/errors.js';
import { signToken } from '../middleware/auth.js';
import { validateProfilePayload } from '../utils/profileValidation.js';
import { config } from '../config/env.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROFILE_COLUMNS = `id, name, email, phone, to_char(date_of_birth, 'YYYY-MM-DD') AS date_of_birth, gender, diabetes_type, diagnosis_year`;

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    date_of_birth: user.date_of_birth,
    gender: user.gender,
    diabetes_type: user.diabetes_type,
    diagnosis_year: user.diagnosis_year,
  };
}

function validateCredentials({ name, email, password }, requireName) {
  const errors = [];
  if (requireName && (!name || !name.trim())) errors.push('Please enter your name.');
  if (!email || !EMAIL_PATTERN.test(email)) errors.push('Please enter a valid email address.');
  if (!password || password.length < 8) errors.push('Password must be at least 8 characters.');
  if (errors.length) throw validationError(errors);
}

export async function registerUser(input) {
  validateCredentials(input, true);
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(input.password, config.bcryptRounds);

  try {
    const result = await query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING ${PROFILE_COLUMNS}`,
      [name, email, passwordHash],
    );
    const user = result.rows[0];
    return { user: publicUser(user), token: signToken(user) };
  } catch (error) {
    if (error.code === '23505') {
      throw new AppError(409, 'An account with this email already exists.');
    }
    throw error;
  }
}

export async function loginUser(input) {
  validateCredentials(input, false);
  const email = input.email.trim().toLowerCase();
  const result = await query(`SELECT password_hash, ${PROFILE_COLUMNS} FROM users WHERE email = $1`, [email]);
  const user = result.rows[0];

  if (!user || !(await bcrypt.compare(input.password, user.password_hash))) {
    throw new AppError(401, 'Invalid email or password.');
  }

  return { user: publicUser(user), token: signToken(user) };
}

export async function getUserById(id) {
  const result = await query(`SELECT ${PROFILE_COLUMNS} FROM users WHERE id = $1`, [id]);
  if (!result.rows[0]) throw new AppError(404, 'User not found.');
  return publicUser(result.rows[0]);
}

export async function updateUserProfile(id, input) {
  const validation = validateProfilePayload(input);
  if (validation.errors.length) throw validationError(validation.errors);

  const profile = validation.data;
  const result = await query(
    `UPDATE users
     SET name = $1,
         phone = $2,
         date_of_birth = $3,
         gender = $4,
         diabetes_type = $5,
         diagnosis_year = $6
     WHERE id = $7
     RETURNING ${PROFILE_COLUMNS}`,
    [
      profile.name,
      profile.phone,
      profile.date_of_birth,
      profile.gender,
      profile.diabetes_type,
      profile.diagnosis_year,
      id,
    ],
  );

  if (!result.rows[0]) throw new AppError(404, 'User not found.');
  return publicUser(result.rows[0]);
}
