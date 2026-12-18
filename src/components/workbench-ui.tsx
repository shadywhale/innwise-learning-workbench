import type { ReactNode } from "react";
import { ArrowUpRight, Check, ChevronDown, CircleHelp } from "lucide-react";

export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div className="heading-copy">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          {eyebrow}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions ? <div className="heading-actions">{actions}</div> : null}
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <div className="min-w-0">
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {action ? <div className="panel-action">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function Button({
  children,
  variant = "secondary",
  size = "regular",
  onClick,
  type = "button",
  disabled = false,
  className = "",
  ariaLabel,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "quiet" | "dark";
  size?: "regular" | "small";
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      className={`button button-${variant} button-${size} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: string }) {
  return <span className={`tag tag-${tone.toLowerCase().replaceAll(" ", "-")}`}>{children}</span>;
}

export function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange?: (value: string) => void;
}) {
  return (
    <label className="field-label">
      <span>{label}</span>
      <span className="select-wrap">
        <select value={value} onChange={(event) => onChange?.(event.target.value)}>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden="true" />
      </span>
    </label>
  );
}

export function StatusLine({ children, tone = "green" }: { children: ReactNode; tone?: string }) {
  return (
    <span className={`status-line status-${tone}`}>
      <span className="status-dot" />
      {children}
    </span>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div className="progress-wrap" aria-label={label ?? `${value}% complete`}>
      <div className="progress-track">
        <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
      {label ? <span className="progress-label">{label}</span> : null}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  change,
  note,
  icon,
  tone = "coral",
}: {
  label: string;
  value: string;
  change: string;
  note: string;
  icon: ReactNode;
  tone?: string;
}) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className={`metric-icon metric-icon-${tone}`}>{icon}</span>
        <span className="metric-label">{label}</span>
        <ArrowUpRight size={14} className="metric-arrow" />
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-bottom">
        <span className="metric-change">{change}</span>
        <span>{note}</span>
      </div>
    </article>
  );
}

export function Modal({
  title,
  description,
  onClose,
  children,
  className,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className={`modal-card${className ? ` ${className}` : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          <Button variant="quiet" size="small" onClick={onClose} ariaLabel="Close dialog">
            ×
          </Button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function InlineNotice({ children }: { children: ReactNode }) {
  return (
    <div className="inline-notice">
      <CircleHelp size={15} />
      {children}
    </div>
  );
}

export function SavedNotice({ message }: { message: string }) {
  return (
    <div className="saved-notice">
      <Check size={14} />
      {message}
    </div>
  );
}
