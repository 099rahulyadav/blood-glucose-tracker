import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import ReadingForm from './ReadingForm.jsx';
import ReadingsList from './ReadingsList.jsx';
import ReportsPanel from './ReportsPanel.jsx';

const PAGE_SIZE = 10;

export default function Dashboard({ auth, onLogout }) {
  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [editingReading, setEditingReading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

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
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">S</span>
          <div>
            <strong>Sweety</strong>
            <span>Blood glucose tracker</span>
          </div>
        </div>
        <div className="user-menu">
          <span>Hi, {auth.user.name}</span>
          <button type="button" className="secondary-button" onClick={onLogout}>Log out</button>
        </div>
      </header>

      <main>
        <section className="dashboard-intro">
          <p className="eyebrow">Today’s care</p>
          <h1>Track meals, notice patterns, stay informed.</h1>
          <p>Enter up to four readings per day and review your daily and monthly summaries.</p>
        </section>

        {error && <p className="error-message global-error" role="alert">{error}</p>}

        <div className="dashboard-grid">
          <div className="left-column">
            <ReadingForm
              token={auth.token}
              editingReading={editingReading}
              onSaved={refreshReadings}
              onCancel={() => setEditingReading(null)}
            />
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

          <ReportsPanel token={auth.token} refreshKey={refreshKey} />
        </div>
      </main>
    </div>
  );
}
