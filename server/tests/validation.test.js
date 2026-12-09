import test from 'node:test';
import assert from 'node:assert/strict';
import { validateReadingPayload } from '../src/utils/validation.js';

test('requires a glucose value', () => {
  const result = validateReadingPayload({ date: '2026-10-15', slot: 'After lunch' });
  assert.equal(result.errors[0], 'Please enter a glucose value.');
});

test('accepts only whole numbers between 40 and 600', () => {
  for (const value of [39, 601, 100.5, 'abc']) {
    const result = validateReadingPayload({ date: '2026-10-15', slot: 'After lunch', value });
    assert.ok(result.errors.includes('Value must be between 40 and 600 mg/dl.'));
  }

  const valid = validateReadingPayload({ date: '2026-10-15', slot: 'After lunch', value: '120' });
  assert.deepEqual(valid.errors, []);
  assert.equal(valid.data.value, 120);
});

test('rejects future dates with the required message', () => {
  const result = validateReadingPayload({ date: '2999-01-01', slot: 'After dinner', value: 120 });
  assert.ok(result.errors.includes('Date cannot be in the future.'));
});

test('rejects unknown slots', () => {
  const result = validateReadingPayload({ date: '2026-10-15', slot: 'Bedtime', value: 120 });
  assert.ok(result.errors.includes('Please choose a valid time slot.'));
});
