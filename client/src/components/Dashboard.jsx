import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { gsap, prefersReducedMotion, useGSAP } from '../animation.js';
import ReadingForm from './ReadingForm.jsx';
import ReadingsList from './ReadingsList.jsx';
import ReportsPanel from './ReportsPanel.jsx';

const PAGE_SIZE = 10;

function PowerOffIcon() {
  return (
    <svg className="power-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v8" />
      <path d="M6.3 6.4a8 8 0 1 0 11.4 0" />
    </svg>
  );
}

export default function Dashboard({ auth, onLogout }) {
  const container = useRef(null);
  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [editingReading, setEditingReading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.from('[data-animate]', {
      y: 26,
      autoAlpha: 0,
      duration: 0.72,
      stagger: 0.09,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
    });
    gsap.to('.care-halo', {
      rotate: 8,
      scale: 1.04,
      duration: 5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      transformOrigin: 'center',
    });
  }, { scope: container });

  const loadReadings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest(`/readings?page=${page}&limit=${PAGE_SIZE}`, { token: auth.token });
      setReadings(result.data);
      setPagination(result.pagination);
    } catch (requestError) {
      if (requestError.status === 401) {
        onLogout();
      } else {
        setError(requestError.message);
      }
    } finally {
      setLoading(false);
    }
  }, [auth.token, page, onLogout]);

  useEffect(() => {
    loadReadings();
  }, [loadReadings, refreshKey]);

  function refreshReadings() {
    setEditingReading(null);
    setRefreshKey((key) => key + 1);
  }

  async function handleDelete(reading) {
    const confirmed = window.confirm(`Delete the ${reading.slot} reading from ${reading.reading_date}?`);
    if (!confirmed) return;

    setError('');
    try {
      await apiRequest(`/readings/${reading.id}`, { method: 'DELETE', token: auth.token });
      refreshReadings();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="app-shell" ref={container}>
      <header className="topbar" data-animate>
        <div className="brand">
          <span className="brand-mark">S</span>
          <div>
            <strong>Sweety</strong>
            <span>Mindful glucose care</span>
          </div>
        </div>
        <div className="user-menu">
          <span>Hi, {auth.user.name}</span>
          <button type="button" className="secondary-button logout-button" aria-label="Log out" onClick={onLogout}>
            <PowerOffIcon />
            <span className="logout-text">Log out</span>
          </button>
        </div>
      </header>

      <main>
        <section className="dashboard-intro" data-animate>
          <div className="intro-copy">
            <p className="eyebrow">Today’s care ritual</p>
            <h1>Small readings. Clearer patterns. Kinder care.</h1>
            <p>
              A quiet dashboard for capturing the four moments that matter and understanding
              how your glucose moves through the month.
            </p>
          </div>
          <aside className="care-note" aria-label="Tracking guidance">
            <div className="care-halo" aria-hidden="true" />
            <span className="care-note-icon" aria-hidden="true">✦</span>
            <div>
              <strong>Today’s gentle reminder</strong>
              <p>Consistency matters more than perfection. Capture what you can, when you can.</p>
            </div>
          </aside>
        </section>

        {error && <p className="error-message global-error" role="alert">{error}</p>}

        <div className="dashboard-grid">
          <div className="left-column">
            <div data-animate>
              <ReadingForm
                token={auth.token}
                editingReading={editingReading}
                onSaved={refreshReadings}
                onCancel={() => setEditingReading(null)}
              />
            </div>
            <div data-animate>
              <ReadingsList
                readings={readings}
                loading={loading}
                onEdit={setEditingReading}
                onDelete={handleDelete}
              />
              {pagination.totalPages > 1 && (
                <nav className="pagination" aria-label="Reading pages">
                  <button type="button" className="secondary-button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    Previous
                  </button>
                  <span>Page {pagination.page} of {pagination.totalPages}</span>
                  <button
                    type="button"
                    className="secondary-button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </button>
                </nav>
              )}
            </div>
          </div>

          <div className="reports-column" data-animate>
            <ReportsPanel token={auth.token} refreshKey={refreshKey} />
          </div>
        </div>
      </main>
    </div>
  );
}
