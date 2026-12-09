import { isFutureDate, isValidDateString } from './dates.js';

export const READING_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

function normalizeInteger(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return Number.NaN;
}

export function validateReadingPayload(payload, { partial = false } = {}) {
  const errors = [];
  const result = {};
  const hasValue = Object.prototype.hasOwnProperty.call(payload, 'value');
  const hasDate = Object.prototype.hasOwnProperty.call(payload, 'date') || Object.prototype.hasOwnProperty.call(payload, 'reading_date');
  const hasSlot = Object.prototype.hasOwnProperty.call(payload, 'slot');

  if (!partial || hasDate) {
    const date = payload.reading_date || payload.date;
    if (!date) {
      errors.push('Please choose a date.');
    } else if (!isValidDateString(date)) {
      errors.push('Please choose a valid date.');
    } else if (isFutureDate(date)) {
      errors.push('Date cannot be in the future.');
    } else {
      result.reading_date = date;
    }
  }

  if (!partial || hasSlot) {
    if (!payload.slot) {
      errors.push('Please choose a time slot.');
    } else if (!READING_SLOTS.includes(payload.slot)) {
      errors.push('Please choose a valid time slot.');
    } else {
      result.slot = payload.slot;
    }
  }

  if (!partial || hasValue) {
    if (payload.value === undefined || payload.value === null || payload.value === '') {
      errors.push('Please enter a glucose value.');
    } else {
      const value = normalizeInteger(payload.value);
      if (!Number.isInteger(value) || value < 40 || value > 600) {
        errors.push('Value must be between 40 and 600 mg/dl.');
      } else {
        result.value = value;
      }
    }
  }

  return { errors, data: result };
}
