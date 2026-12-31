import './StatusBadge.css';

export default function StatusBadge({ status }) {
  const key = (status || '').toLowerCase().replace(/\s+/g, '-');
  const known = [
    'approved',
    'active',
    'completed',
    'pending',
    'on-leave',
    'rejected',
    'inactive',
    'cancelled',
    'scheduled',
  ];
  const variant = known.includes(key) ? `badge-${key}` : 'badge-default';

  return (
    <span className={`status-badge ${variant}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  );
}
