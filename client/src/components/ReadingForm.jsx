import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { READING_SLOTS } from '../constants.js';
import { todayString } from '../utils.js';

const emptyForm = {
  date: todayString(),
  slot: '',
  value: '',
};

function validateForm(form) {
  if (!form.date) return 'Please choose a date.';
  if (form.date > todayString()) return 'Date cannot be in the future.';
  if (!form.slot) return 'Please choose a time slot.';
  if (form.value === '') return 'Please enter a glucose value.';
  const value = Number(form.value);
  if (!Number.isInteger(value) || value < 40 || value > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }
  return '';
}

export default function ReadingForm({ token, editingReading, onSaved, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingReading) {
      setForm({
        date: editingReading.reading_date,
        slot: editingReading.slot,
        value: String(editingReading.value),
      });
    } else {
      setForm(emptyForm);
    }
    setError('');
  }, [editingReading]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationMessage = validateForm(form);
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const method = editingReading ? 'PUT' : 'POST';
      const path = editingReading ? `/readings/${editingReading.id}` : '/readings';
      await apiRequest(path, {
        method,
        token,
        body: { ...form, value: Number(form.value) },
      });
      setForm(emptyForm);
      onSaved();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel form-panel" aria-labelledby="reading-form-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">New reading</p>
          <h2 id="reading-form-title">{editingReading ? 'Edit reading' : 'Add a reading'}</h2>
        </div>
        {editingReading && (
          <button type="button" className="secondary-button" onClick={onCancel}>
            Cancel edit
          </button>
        )}
      </div>

      <form className="reading-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="reading-date">
          Date
          <input
            id="reading-date"
            name="date"
            type="date"
            max={todayString()}
            value={form.date}
            onChange={updateField}
            disabled={submitting}
          />
        </label>

        <label htmlFor="reading-slot">
          Time slot
          <select id="reading-slot" name="slot" value={form.slot} onChange={updateField} disabled={submitting}>
            <option value="">Choose a slot</option>
            {READING_SLOTS.map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </label>

        <label htmlFor="glucose-value">
          Glucose value (mg/dl)
          <input
            id="glucose-value"
            name="value"
            type="number"
            inputMode="numeric"
            min="40"
            max="600"
            step="1"
            placeholder="120"
            value={form.value}
            onChange={updateField}
            disabled={submitting}
          />
        </label>

        {error && <p className="error-message" role="alert">{error}</p>}

        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : editingReading ? 'Save changes' : 'Add reading'}
        </button>
      </form>
    </section>
  );
}
