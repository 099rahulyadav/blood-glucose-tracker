import { formatDisplayDate } from '../utils.js';

export default function ReadingsList({ readings, loading, pagination, onPageChange, onEdit, onDelete }) {
  return (
    <section className="panel readings-panel" aria-labelledby="readings-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">History</p>
          <h2 id="readings-title">Your readings</h2>
        </div>
      </div>

      {loading ? (
        <p className="empty-state">Loading readings…</p>
      ) : readings.length === 0 ? (
        <div className="empty-state">
          <strong>No readings yet.</strong>
          <p>Add your first glucose reading using the form.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Slot</th>
                <th>Value</th>
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {readings.map((reading) => (
                <tr key={reading.id}>
                  <td data-label="Date">{formatDisplayDate(reading.reading_date)}</td>
                  <td data-label="Slot">{reading.slot}</td>
                  <td data-label="Value"><span className="value-text"><strong>{reading.value}</strong> mg/dl</span></td>
                  <td data-label="Actions" className="row-actions">
                    <button type="button" className="secondary-button" onClick={() => onEdit(reading)}>Edit</button>
                    <button type="button" className="danger-button" onClick={() => onDelete(reading)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <nav className="pagination" aria-label="Reading pages">
          <button type="button" className="secondary-button" disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)}>
            Previous
          </button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button
            type="button"
            className="secondary-button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </section>
  );
}
