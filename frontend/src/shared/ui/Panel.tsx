import type { HTMLAttributes } from 'react';
import Skeleton from './Skeleton';

type PanelProps = HTMLAttributes<HTMLDivElement> & {
  loading?: boolean;
  disabled?: boolean;
  /** Adds hover elevation and a visible focus ring for clickable panels. */
  interactive?: boolean;
  padding?: 'md' | 'lg';
  radius?: 'card' | 'panel';
  /** Number of placeholder lines while loading. */
  skeletonLines?: number;
};

export default function Panel({
  loading = false,
  disabled = false,
  interactive = false,
  padding = 'md',
  radius = 'card',
  skeletonLines = 3,
  className = '',
  children,
  onClick,
  tabIndex,
  ...props
}: PanelProps) {
  const clickable = interactive || Boolean(onClick);

  return (
    <div
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
      tabIndex={clickable ? (tabIndex ?? 0) : tabIndex}
      onClick={disabled ? undefined : onClick}
      className={`relative border border-line bg-surface shadow-1 transition-[border-color,box-shadow] duration-[var(--motion-hover)] ease-out focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transition-none ${
        radius === 'panel' ? 'rounded-panel' : 'rounded-card'
      } ${padding === 'lg' ? 'p-6' : 'p-4'} ${
        clickable && !disabled ? 'hover:border-line-strong hover:shadow-2' : ''
      } ${disabled ? 'pointer-events-none opacity-60' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <div className="space-y-3" aria-hidden="true">
          {Array.from({ length: skeletonLines }, (_, index) => (
            <Skeleton key={index} variant="line" width={index === skeletonLines - 1 ? '60%' : '100%'} />
          ))}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
