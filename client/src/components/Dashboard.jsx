import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { gsap, prefersReducedMotion, useGSAP } from '../animation.js';
import ProfileModal from './ProfileModal.jsx';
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

function BrandMark() {
  return (
    <svg className="brand-icon" viewBox="0 0 48 48" aria-hidden="true">
      <path
        className="brand-drop"
        d="M24 4.5c5.8 7.4 11.5 13.7 11.5 21a11.5 11.5 0 1 1-23 0c0-7.3 5.7-13.6 11.5-21Z"
      />
      <path
        className="brand-leaf"
        d="M18.5 28.5c5.8-.3 10-4.6 11.5-11.5-5.8.3-10 4.6-11.5 11.5Z"
      />
      <path className="brand-vein" d="M19 28c3.8-1.7 7-5 9-9.5" />
    </svg>
  );
}

function profileInitials(name) {
  return (name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'S';
}

export default function Dashboard({ auth, onLogout, onProfileUpdated }) {
  const container = useRef(null);
  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [editingReading, setEditingReading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    function handleScroll() {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 16) {
        setHeaderHidden(false);
      } else if (currentScrollY > lastScrollY + 6) {
        setHeaderHidden(true);
      } else if (currentScrollY < lastScrollY - 6) {
        setHeaderHidden(false);
      }
      lastScrollY = currentScrollY;
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
      <header className={`topbar${headerHidden ? ' topbar-hidden' : ''}`} data-animate>
        <div className="brand">
          <span className="brand-mark"><BrandMark /></span>
          <div>
            <strong>Sweety</strong>
            <span>Mindful glucose care</span>
          </div>
        </div>
        <div className="user-menu">
          <span>Hi, {auth.user.name}</span>
          <button type="button" className="profile-trigger" aria-label="Open profile" onClick={() => setProfileOpen(true)}>
            <span className="profile-avatar" aria-hidden="true">{profileInitials(auth.user.name)}</span>
            <span className="profile-trigger-text">Profile</span>
          </button>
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
                pagination={pagination}
                onPageChange={setPage}
                onEdit={setEditingReading}
                onDelete={handleDelete}
              />
            </div>
          </div>

          <div className="reports-column" data-animate>
            <ReportsPanel token={auth.token} refreshKey={refreshKey} />
          </div>
        </div>
      </main>

      {profileOpen && (
        <ProfileModal
          token={auth.token}
          user={auth.user}
          onClose={() => setProfileOpen(false)}
          onProfileUpdated={onProfileUpdated}
        />
      )}
    </div>
  );
}
