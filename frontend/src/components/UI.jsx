import { LoaderCircle } from 'lucide-react';

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = '', ...props }) {
  return <section className={`card ${className}`} {...props}>{children}</section>;
}

export function LoadingState({ label = 'Loading your workspace…' }) {
  return <div className="loading-state"><LoaderCircle className="spin" size={22} />{label}</div>;
}

export function EmptyState({ title, children }) {
  return <div className="empty-state"><span className="empty-mark">✦</span><strong>{title}</strong>{children && <p>{children}</p>}</div>;
}

export function ProgressBar({ value, color }) {
  const width = Math.min(100, Math.max(0, Number(value) || 0));
  return <div className="progress-track" role="progressbar" aria-valuenow={width} aria-valuemin="0" aria-valuemax="100">
    <span style={{ width: `${width}%`, ...(color ? { background: color } : {}) }} />
  </div>;
}

export function StatusBadge({ status }) {
  const labels = {
    safe: 'Safe',
    warning: 'Watch closely',
    below_target: 'Below target',
    target_achieved: 'Target met'
  };
  return <span className={`status-badge status-${status}`}>{labels[status] || status}</span>;
}

export function Field({ label, hint, ...props }) {
  return <label className="field">
    <span>{label}</span>
    <input {...props} />
    {hint && <small>{hint}</small>}
  </label>;
}

export function SelectField({ label, children, ...props }) {
  return <label className="field">
    <span>{label}</span>
    <select {...props}>{children}</select>
  </label>;
}

export function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="modal card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-header"><h2 id="modal-title">{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={onClose}>×</button></div>
      {children}
    </section>
  </div>;
}
