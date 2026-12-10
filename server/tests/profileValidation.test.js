import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProfilePayload } from '../src/utils/profileValidation.js';

test('accepts a complete valid profile', () => {
  const result = validateProfilePayload({
    name: 'Demo User',
    phone: '+1 555 010 1234',
    date_of_birth: '1988-04-12',
    gender: 'female',
    diabetes_type: 'type-2',
    diagnosis_year: '2018',
  });

  assert.deepEqual(result.errors, []);
  assert.equal(result.data.diagnosis_year, 2018);
});

test('requires a profile name', () => {
  const result = validateProfilePayload({ name: '' });
  assert.ok(result.errors.includes('Please enter your name.'));
});

test('rejects future birth dates and invalid diagnosis years', () => {
  const birthResult = validateProfilePayload({ name: 'Demo', date_of_birth: '2999-01-01' });
  assert.ok(birthResult.errors.includes('Date of birth cannot be in the future.'));

  const diagnosisResult = validateProfilePayload({ name: 'Demo', diagnosis_year: '1800' });
  assert.ok(diagnosisResult.errors.includes('Please enter a valid diagnosis year.'));
});

test('rejects diagnosis before birth year', () => {
  const result = validateProfilePayload({
    name: 'Demo',
    date_of_birth: '1990-05-10',
    diagnosis_year: '1989',
  });
  assert.ok(result.errors.includes('Diagnosis year cannot be before your birth year.'));
});
