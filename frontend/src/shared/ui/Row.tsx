import type { HTMLAttributes } from 'react';
import Skeleton from './Skeleton';

type RowProps = HTMLAttributes<HTMLDivElement> & {
  selected?: boolean;
  disabled?: boolean;
  loading?: boolean;
  /** Adds hover surface and an inset focus ring for actionable rows. */
  interactive?: boolean;
};

export default function Row({
  selected = false,
  disabled = false,
  loading = false,
  interactive = false,
  className = '',
  children,
  onClick,
  tabIndex,
  ...props
}: RowProps) {
  const clickable = interactive || Boolean(onClick);

  return (
    <div
      aria-busy={loading || undefined}
      data-selected={selected || undefined}
      aria-disabled={disabled || undefined}
      tabIndex={clickable ? (tabIndex ?? 0) : tabIndex}
      onClick={disabled ? undefined : onClick}
      className={`relative flex min-h-12 items-center gap-3 border-b border-line bg-transparent px-4 py-3 text-body text-ink transition-colors duration-[var(--motion-hover)] ease-out focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-[-2px] motion-reduce:transition-none ${
        selected ? 'bg-brand-soft text-brand-ink' : ''
      } ${clickable && !disabled && !selected ? 'hover:bg-surface-soft' : ''} ${
        disabled ? 'pointer-events-none text-[var(--color-text-tertiary)]' : ''
      } ${className}`}
      {...props}
    >
      {selected ? (
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-brand" />
      ) : null}
      {loading ? (
        <Skeleton variant="row" width="100%" height={40} />
      ) : (
        children
      )}
    </div>
  );
}
