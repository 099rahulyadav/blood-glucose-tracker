import { useState } from 'react';
import { apiRequest } from '../api/client.js';

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === 'register';

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function switchMode() {
    setMode(isRegister ? 'login' : 'register');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await apiRequest(`/auth/${mode}`, { method: 'POST', body: form });
      onAuthenticated(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-hero" aria-labelledby="app-title">
        <p className="eyebrow">Sweety</p>
        <h1 id="app-title">Understand your glucose, one day at a time.</h1>
        <p>
          Record fasting and post-meal readings, then review daily and monthly trends in a calm,
          simple dashboard.
        </p>
      </section>

      <section className="auth-card" aria-label={isRegister ? 'Create account' : 'Log in'}>
        <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
        <p className="muted">
          {isRegister ? 'Start tracking up to four readings each day.' : 'Log in to view your readings and reports.'}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <label htmlFor="name">
              Name
              <input
                id="name"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={updateField}
                disabled={submitting}
              />
            </label>
          )}

          <label htmlFor="email">
            Email
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={updateField}
              disabled={submitting}
            />
          </label>

          <label htmlFor="password">
            Password
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={form.password}
              onChange={updateField}
              disabled={submitting}
            />
          </label>

          {error && <p className="error-message" role="alert">{error}</p>}

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Please wait…' : isRegister ? 'Sign up' : 'Log in'}
          </button>
        </form>

        <button className="link-button" type="button" onClick={switchMode}>
          {isRegister ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </section>
    </main>
  );
}
