import type { ReactNode } from 'react';

type MetricTone = 'info' | 'success' | 'warning' | 'danger';

interface MetricCardProps {
  label: string;
  value: string | number;
  hint?: string;
  tone?: MetricTone;
  icon?: ReactNode;
  onClick?: () => void;
}

export function MetricCard({ label, value, hint, tone = 'info', icon, onClick }: MetricCardProps) {
  const content = (
    <>
      <div className="metric-card-header">
        <p className="card-kicker">{label}</p>
        {icon ? <span className="metric-card-icon">{icon}</span> : null}
      </div>
      <p className="stat-value">{value}</p>
      {hint ? <p className="page-description">{hint}</p> : null}
    </>
  );

  if (onClick) {
    return (
      <button className={`stat-card metric-card metric-card-${tone} is-clickable`} type="button" onClick={onClick}>
        {content}
      </button>
    );
  }

  return <article className={`stat-card metric-card metric-card-${tone}`}>{content}</article>;
}
