export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function pad(value) {
  return String(value).padStart(2, '0');
}

export function formatDateParts(year, month, day) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function todayDateString(now = new Date()) {
  return formatDateParts(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function isFutureDate(dateString, now = new Date()) {
  return dateString > todayDateString(now);
}

export function monthToDateRange(dateString) {
  const [year, month] = dateString.split('-').map(Number);
  return {
    startDate: formatDateParts(year, month, 1),
    endDate: dateString,
  };
}

export function previousMonthRange(dateString) {
  const [year, month] = dateString.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 2, 1));
  const end = new Date(Date.UTC(year, month - 1, 0));
  return {
    startDate: formatDateParts(start.getUTCFullYear(), start.getUTCMonth() + 1, start.getUTCDate()),
    endDate: formatDateParts(end.getUTCFullYear(), end.getUTCMonth() + 1, end.getUTCDate()),
  };
}
