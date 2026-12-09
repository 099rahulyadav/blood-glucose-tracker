import { formatDisplayDate } from '../utils.js';

function formatRange(report) {
  if (report.startDate === report.endDate) return formatDisplayDate(report.startDate);
  return `${formatDisplayDate(report.startDate)} – ${formatDisplayDate(report.endDate)}`;
}

export default function ReportCard({ title, report, daily = false }) {
  const hasReadings = report.stats.count > 0;

  return (
    <article className="report-card">
      <div className="report-card-header">
        <div>
          <h3>{title}</h3>
          <span>{formatRange(report)}</span>
        </div>
        <span className="report-leaf" aria-hidden="true">✦</span>
      </div>

      {!hasReadings ? (
        <p className="empty-state compact">No readings recorded in this period yet.</p>
      ) : (
        <>
          <div className="report-overview">
            <div className="average-orb" aria-label={`Average ${report.stats.average.toFixed(1)} mg per deciliter`}>
              <strong>{report.stats.average.toFixed(1)}</strong>
              <span>avg mg/dl</span>
            </div>
            <dl className="stats-grid">
              <div>
                <dt>Highest</dt>
                <dd>{report.stats.highest} <span>mg/dl</span></dd>
              </div>
              <div>
                <dt>Lowest</dt>
                <dd>{report.stats.lowest} <span>mg/dl</span></dd>
              </div>
              <div>
                <dt>Readings</dt>
                <dd>{report.stats.count}</dd>
              </div>
            </dl>
          </div>

          {daily && (
            <ul className="daily-readings">
              {report.readings.map((reading) => (
                <li key={reading.id}>
                  <span className="slot-dot" aria-hidden="true" />
                  <span>{reading.slot}</span>
                  <strong>{reading.value} mg/dl</strong>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </article>
  );
}
