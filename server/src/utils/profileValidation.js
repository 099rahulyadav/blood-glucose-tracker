const GENDERS = new Set(['female', 'male', 'non-binary', 'prefer-not-to-say']);
const DIABETES_TYPES = new Set(['type-1', 'type-2', 'gestational', 'prediabetes', 'other']);
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_PATTERN = /^[+()\-.\s\d]{7,30}$/;

function emptyToNull(value) {
  const trimmed = typeof value === 'string' ? value.trim() : value;
  return trimmed ? trimmed : null;
}

function isValidDateOnly(value) {
  if (!DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function todayDateOnly() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateProfilePayload(input = {}) {
  const errors = [];
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const phone = emptyToNull(input.phone);
  const dateOfBirth = emptyToNull(input.date_of_birth);
  const gender = emptyToNull(input.gender);
  const diabetesType = emptyToNull(input.diabetes_type);
  const rawDiagnosisYear = emptyToNull(input.diagnosis_year);
  let diagnosisYear = null;

  if (!name) errors.push('Please enter your name.');
  if (name.length > 120) errors.push('Name must be 120 characters or fewer.');
  if (phone && (!PHONE_PATTERN.test(phone) || phone.replace(/\D/g, '').length < 7)) {
    errors.push('Please enter a valid phone number.');
  }
  if (dateOfBirth) {
    if (!isValidDateOnly(dateOfBirth)) {
      errors.push('Please enter a valid date of birth.');
    } else if (dateOfBirth > todayDateOnly()) {
      errors.push('Date of birth cannot be in the future.');
    }
  }
  if (gender && !GENDERS.has(gender)) errors.push('Please choose a valid gender option.');
  if (diabetesType && !DIABETES_TYPES.has(diabetesType)) errors.push('Please choose a valid diabetes type.');

  if (rawDiagnosisYear !== null) {
    diagnosisYear = Number(rawDiagnosisYear);
    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(diagnosisYear) || diagnosisYear < 1900 || diagnosisYear > currentYear) {
      errors.push('Please enter a valid diagnosis year.');
    } else if (dateOfBirth && isValidDateOnly(dateOfBirth) && diagnosisYear < Number(dateOfBirth.slice(0, 4))) {
      errors.push('Diagnosis year cannot be before your birth year.');
    }
  }

  return {
    errors,
    data: {
      name,
      phone,
      date_of_birth: dateOfBirth,
      gender,
      diabetes_type: diabetesType,
      diagnosis_year: diagnosisYear,
    },
  };
}
