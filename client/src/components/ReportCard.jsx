import { formatDisplayDate } from '../utils.js';

function formatRange(report) {
  if (report.startDate === report.endDate) return formatDisplayDate(report.startDate);
  return `${formatDisplayDate(report.startDate)} – ${formatDisplayDate(report.endDate)}`;
}

export default function ReportCard({ title, report, daily = false }) {
  return (
    <article className="report-card">
      <div className="report-card-header">
        <h3>{title}</h3>
        <span>{formatRange(report)}</span>
      </div>

      {report.stats.count === 0 ? (
        <p className="empty-state compact">No readings recorded in this period yet.</p>
      ) : (
        <>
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
              <dt>Average</dt>
              <dd>{report.stats.average.toFixed(1)} <span>mg/dl</span></dd>
            </div>
            <div>
              <dt>Readings</dt>
              <dd>{report.stats.count}</dd>
            </div>
          </dl>

          {daily && (
            <ul className="daily-readings">
              {report.readings.map((reading) => (
                <li key={reading.id}>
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
