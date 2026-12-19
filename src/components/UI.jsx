import { STATUS_LABEL, colorFor, initials } from "../utils.js";

export function PageHead({ eyebrow, title, children }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 className="page-title">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function StatCard({ label, value, children }) {
  return (
    <div className="card stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">{children}</div>
    </div>
  );
}

export function Avatar({ name, id, size = "" }) {
  return (
    <span className={`avatar ${size}`} style={{ background: colorFor(id) }}>
      {initials(name)}
    </span>
  );
}

export function Person({ name, id }) {
  return (
    <div className="person">
      <Avatar name={name} id={id} />
      {name}
    </div>
  );
}

export function StatusPill({ status, label }) {
  return <span className={`pill ${status}`}>{label ?? STATUS_LABEL[status]}</span>;
}

export function ProgressBar({ value }) {
  const on = Math.round(value / 10);
  return (
    <span className="progress">
      <span className="segments">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} className={i < on ? "on" : ""} />
        ))}
      </span>
      <span>{value}%</span>
    </span>
  );
}
