import { formatDisplayDate } from '../utils.js';

function formatRange(report) {
  if (report.startDate === report.endDate) return formatDisplayDate(report.startDate);
  return `${formatDisplayDate(report.startDate)} – ${formatDisplayDate(report.endDate)}`;
}

function glucosePosition(value) {
  return Math.min(100, Math.max(0, ((value - 40) / 560) * 100));
}

function ReportRange({ stats }) {
  const lowest = glucosePosition(stats.lowest);
  const average = glucosePosition(stats.average);
  const highest = glucosePosition(stats.highest);

  return (
    <div
      className="report-range"
      role="img"
      aria-label={`Glucose range from ${stats.lowest} to ${stats.highest} mg/dl, averaging ${stats.average.toFixed(1)} mg/dl`}
    >
      <div className="range-legend" aria-hidden="true">
        <span><i className="legend-dot lowest" />Low {stats.lowest}</span>
        <span><i className="legend-dot average" />Avg {stats.average.toFixed(1)}</span>
        <span><i className="legend-dot highest" />High {stats.highest}</span>
      </div>
      <div className="range-track" aria-hidden="true">
        <span className="range-band" style={{ left: `${lowest}%`, width: `${Math.max(highest - lowest, 1)}%` }} />
        <span className="range-marker marker-lowest" style={{ left: `${lowest}%` }} />
        <span className="range-marker marker-average" style={{ left: `${average}%` }} />
        <span className="range-marker marker-highest" style={{ left: `${highest}%` }} />
      </div>
      <div className="range-scale" aria-hidden="true">
        <span>40</span>
        <span>600 mg/dl</span>
      </div>
    </div>
  );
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

          <ReportRange stats={report.stats} />
        </>
      )}
    </article>
  );
}
