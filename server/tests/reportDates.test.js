import test from 'node:test';
import assert from 'node:assert/strict';
import { monthToDateRange, previousMonthRange } from '../src/utils/dates.js';

test('month-to-date starts on the first and ends on the selected date', () => {
  assert.deepEqual(monthToDateRange('2026-10-15'), {
    startDate: '2026-10-01',
    endDate: '2026-10-15',
  });
});

test('monthly report covers the whole previous month', () => {
  assert.deepEqual(previousMonthRange('2026-10-15'), {
    startDate: '2026-09-01',
    endDate: '2026-09-30',
  });
});

test('previous month handles January across a year boundary', () => {
  assert.deepEqual(previousMonthRange('2026-01-10'), {
    startDate: '2025-12-01',
    endDate: '2025-12-31',
  });
});
