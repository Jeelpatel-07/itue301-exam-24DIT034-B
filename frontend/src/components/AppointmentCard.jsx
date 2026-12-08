const STATUS_BADGE_CLASSES = {
  booked: 'status-badge status-booked',
  'checked-in': 'status-badge status-checked-in',
  'in-consultation': 'status-badge status-in-consultation',
  completed: 'status-badge status-completed',
  cancelled: 'status-badge status-cancelled',
};

function formatDateDDMMYYYY(value) {
  if (!value) return '';

  if (typeof value === 'string') {
    const ddmmyyyy = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (ddmmyyyy) return value;

    const isoPrefix = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoPrefix) {
      const [, year, month, day] = isoPrefix;
      return `${day}/${month}/${year}`;
    }
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const normalizedStatus = String(status || '').toLowerCase();
  const badgeClass =
    STATUS_BADGE_CLASSES[normalizedStatus] || 'status-badge status-cancelled';
  const isVideo = String(visitType || '').toLowerCase() === 'video';

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <div>
          <span className="appointment-no">#{appointmentNo}</span>
          <h3 className="appointment-doctor">{doctorName}</h3>
        </div>
        <div className="appointment-badges">
          {isVideo && <span className="video-badge">VIDEO</span>}
          <span className={badgeClass}>{status}</span>
        </div>
      </div>

      <dl className="appointment-details">
        <div>
          <dt>Date</dt>
          <dd>{formatDateDDMMYYYY(date)}</dd>
        </div>
        <div>
          <dt>Time Slot</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div>
          <dt>Visit Type</dt>
          <dd>{visitType}</dd>
        </div>
        <div>
          <dt>Fee</dt>
          <dd>₹{fee}</dd>
        </div>
      </dl>

      {normalizedStatus === 'booked' && (
        <div className="appointment-actions">
          <button
            type="button"
            className="btn btn-danger-sm"
            onClick={() => onCancel?.(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default AppointmentCard;
