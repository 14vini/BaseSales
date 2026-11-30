import type { HTMLAttributes } from 'react';

export type BadgeTone = 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
  /** Adds a small current-colour dot before the label. */
  dot?: boolean;
};

/* Soft background + ink text only; never a solid status fill. */
const tones: Record<BadgeTone, string> = {
  brand: 'bg-brand-soft text-brand-ink',
  success: 'bg-success-soft text-brand-ink',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  neutral: 'bg-surface-soft text-ink-soft',
};

export default function Badge({
  tone = 'neutral',
  dot = false,
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1 rounded-chip px-2 py-1 text-micro leading-none ${tones[tone]} ${className}`}
      {...props}
    >
      {dot ? <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
