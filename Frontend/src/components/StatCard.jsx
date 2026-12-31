import './StatCard.css';

export default function StatCard({ label, value, subtitle, icon: Icon, accent = 'navy' }) {
  return (
    <div className={`stat-card accent-${accent}`}>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {subtitle && <div className="stat-subtitle">{subtitle}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon accent-${accent}`} aria-hidden="true">
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
