import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import { todayString } from '../utils.js';
import ReportCard from './ReportCard.jsx';

const endpoints = [
  ['daily', '/reports/daily'],
  ['monthToDate', '/reports/month-to-date'],
  ['monthly', '/reports/monthly'],
];

export default function ReportsPanel({ token, refreshKey }) {
  const [date, setDate] = useState(todayString());
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadReports() {
      setLoading(true);
      setError('');
      try {
        const entries = await Promise.all(
          endpoints.map(async ([key, path]) => {
            const result = await apiRequest(`${path}?date=${date}`, { token });
            return [key, result.report];
          }),
        );
        if (!cancelled) setReports(Object.fromEntries(entries));
      } catch (requestError) {
        if (!cancelled) setError(requestError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadReports();
    return () => {
      cancelled = true;
    };
  }, [date, token, refreshKey]);

  return (
    <section className="panel reports-panel" aria-labelledby="reports-title">
      <div className="panel-heading report-controls">
        <div>
          <p className="eyebrow">Insights</p>
          <h2 id="reports-title">Reports</h2>
        </div>
        <label htmlFor="report-date">
          Selected date
          <input
            id="report-date"
            type="date"
            max={todayString()}
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}
      {loading || !reports ? (
        <p className="empty-state">Loading reports…</p>
      ) : (
        <div className="reports-grid">
          <ReportCard title="Daily" report={reports.daily} daily />
          <ReportCard title="Month-to-date" report={reports.monthToDate} />
          <ReportCard title="Previous month" report={reports.monthly} />
        </div>
      )}
    </section>
  );
}
