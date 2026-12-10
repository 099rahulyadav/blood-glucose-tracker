import { useRef, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { gsap, prefersReducedMotion, useGSAP } from '../animation.js';
import PasswordInput from './PasswordInput.jsx';

export default function AuthPage({ onAuthenticated }) {
  const container = useRef(null);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === 'register';

  useGSAP(() => {
    if (prefersReducedMotion()) return;

    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    timeline
      .from('.auth-copy > *', { y: 34, autoAlpha: 0, duration: 0.75, stagger: 0.09 })
      .from('.auth-card', { y: 28, autoAlpha: 0, duration: 0.7 }, '-=0.45')
      .from('.wellness-visual', { scale: 0.92, autoAlpha: 0, duration: 0.8 }, '-=0.65')
      .from('.floating-card', { y: 24, autoAlpha: 0, stagger: 0.14, duration: 0.55 }, '-=0.35');

    gsap.to('.floating-card', {
      y: -10,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      stagger: 0.35,
    });
    gsap.to('.hero-orb', {
      scale: 1.08,
      duration: 4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      transformOrigin: 'center',
    });
  }, { scope: container });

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
    <main className="auth-shell" ref={container}>
      <section className="auth-copy" aria-labelledby="app-title">
        <p className="eyebrow">Sweety mindful diabetes care</p>
        <h1 id="app-title">A softer way to understand your glucose.</h1>
        <p className="hero-text">
          Record fasting and post-meal readings, then turn daily numbers into calm,
          readable patterns that support better conversations about your care.
        </p>
        <div className="hero-proof" aria-label="Product benefits">
          <span>4 guided slots</span>
          <span>Daily clarity</span>
          <span>Monthly trends</span>
        </div>
      </section>

      <div className="wellness-visual" aria-hidden="true">
        <div className="hero-orb" />
        <div className="orb-ring" />
        <div className="floating-card glucose-card">
          <span>Today’s average</span>
          <strong>123.0</strong>
          <small>mg/dl</small>
        </div>
        <div className="floating-card meal-card breakfast">
          <i />
          <div>
            <span>After breakfast</span>
            <strong>142 mg/dl</strong>
          </div>
        </div>
        <div className="floating-card meal-card dinner">
          <i />
          <div>
            <span>Morning fasting</span>
            <strong>96 mg/dl</strong>
          </div>
        </div>
      </div>

      <section className="auth-card" aria-label={isRegister ? 'Create account' : 'Log in'}>
        <div className="auth-card-heading">
          <span className="auth-leaf" aria-hidden="true">S</span>
          <div>
            <h2>{isRegister ? 'Begin your ritual' : 'Welcome back'}</h2>
            <p className="muted">
              {isRegister ? 'A calm space for up to four readings a day.' : 'Your readings and reports are waiting.'}
            </p>
          </div>
        </div>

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

          <div className="field-group">
            <label htmlFor="password">Password</label>
            <PasswordInput
              id="password"
              name="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={form.password}
              onChange={updateField}
              disabled={submitting}
            />
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
          </button>
        </form>

        <button className="link-button" type="button" onClick={switchMode}>
          {isRegister ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </section>
    </main>
  );
}
