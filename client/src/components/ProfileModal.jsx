import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { todayString } from '../utils.js';

const genderOptions = [
  ['female', 'Female'],
  ['male', 'Male'],
  ['non-binary', 'Non-binary'],
  ['prefer-not-to-say', 'Prefer not to say'],
];

const diabetesTypeOptions = [
  ['type-1', 'Type 1'],
  ['type-2', 'Type 2'],
  ['gestational', 'Gestational'],
  ['prediabetes', 'Prediabetes'],
  ['other', 'Other'],
];

function emptyProfile(user) {
  return {
    name: user?.name || '',
    phone: user?.phone || '',
    date_of_birth: user?.date_of_birth || '',
    gender: user?.gender || '',
    diabetes_type: user?.diabetes_type || '',
    diagnosis_year: user?.diagnosis_year ? String(user.diagnosis_year) : '',
  };
}

function initials(name) {
  return (name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'S';
}

export default function ProfileModal({ token, user, onClose, onProfileUpdated }) {
  const [form, setForm] = useState(() => emptyProfile(user));
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const result = await apiRequest('/auth/me', { token });
        if (!cancelled) setForm(emptyProfile(result.user));
      } catch (requestError) {
        if (!cancelled) setError(requestError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape' && !submitting) onClose();
    }

    document.addEventListener('keydown', handleEscape);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.classList.remove('modal-open');
    };
  }, [onClose, submitting]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const result = await apiRequest('/auth/profile', {
        method: 'PUT',
        token,
        body: form,
      });
      onProfileUpdated(result.user);
      setSuccess('Profile saved.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <div className="profile-modal-heading">
          <div className="profile-identity">
            <span className="profile-avatar large" aria-hidden="true">{initials(form.name || user.name)}</span>
            <div>
              <p className="eyebrow">Personal details</p>
              <h2 id="profile-title">Your profile</h2>
              <p>{user.email}</p>
            </div>
          </div>
          <button type="button" className="modal-close" aria-label="Close profile" onClick={onClose} disabled={submitting}>
            ×
          </button>
        </div>

        {loading ? (
          <p className="empty-state compact">Loading profile…</p>
        ) : (
          <form className="profile-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="profile-name">
              Full name
              <input
                id="profile-name"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={updateField}
                disabled={submitting}
              />
            </label>

            <label htmlFor="profile-phone">
              Phone
              <input
                id="profile-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="Optional"
                value={form.phone}
                onChange={updateField}
                disabled={submitting}
              />
            </label>

            <label htmlFor="profile-birth-date">
              Date of birth
              <input
                id="profile-birth-date"
                name="date_of_birth"
                type="date"
                max={todayString()}
                value={form.date_of_birth}
                onChange={updateField}
                disabled={submitting}
              />
            </label>

            <label htmlFor="profile-gender">
              Gender
              <select id="profile-gender" name="gender" value={form.gender} onChange={updateField} disabled={submitting}>
                <option value="">Choose an option</option>
                {genderOptions.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>

            <label htmlFor="profile-diabetes-type">
              Diabetes type
              <select
                id="profile-diabetes-type"
                name="diabetes_type"
                value={form.diabetes_type}
                onChange={updateField}
                disabled={submitting}
              >
                <option value="">Choose a type</option>
                {diabetesTypeOptions.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>

            <label htmlFor="profile-diagnosis-year">
              Diagnosis year
              <input
                id="profile-diagnosis-year"
                name="diagnosis_year"
                type="number"
                inputMode="numeric"
                min="1900"
                max={new Date().getFullYear()}
                placeholder="Optional"
                value={form.diagnosis_year}
                onChange={updateField}
                disabled={submitting}
              />
            </label>

            {error && <p className="error-message" role="alert">{error}</p>}
            {success && <p className="success-message" role="status">{success}</p>}

            <div className="profile-actions">
              <button type="button" className="secondary-button" onClick={onClose} disabled={submitting}>Close</button>
              <button type="submit" className="primary-button" disabled={submitting}>
                {submitting ? 'Saving…' : 'Save profile'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
