import type { ReactNode } from 'react';

export type EmptyStateProps = {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

/** A quiet text line; no card chrome, no icon box. */
export default function EmptyState({
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`py-2 text-caption text-ink-soft ${className}`}>
      {title ? <p className="font-semibold text-ink">{title}</p> : null}
      {description ? <p className="mt-0.5 text-ink-soft">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
