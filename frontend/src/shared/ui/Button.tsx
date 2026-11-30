import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

/** The three canonical button variants. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
/** Legacy names remain accepted so existing call sites keep compiling. */
type LegacyVariant = 'accent' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant | LegacyVariant;
  size?: ButtonSize;
  /** Spinner + aria-busy while the label keeps its space (no width jump). */
  loading?: boolean;
  ref?: Ref<HTMLButtonElement>;
};

const variants: Record<ButtonVariant, string> = {
  primary:
    'border border-brand bg-brand text-on-brand ' +
    'enabled:hover:border-brand-hover enabled:hover:bg-brand-hover ' +
    'enabled:active:scale-[0.98] enabled:active:bg-brand-pressed ' +
    'disabled:border-line disabled:bg-surface-soft disabled:text-[var(--color-text-tertiary)]',
  secondary:
    'border border-line-strong bg-surface text-ink ' +
    'enabled:hover:border-line-strong enabled:hover:bg-surface-soft ' +
    'enabled:active:scale-[0.98] enabled:active:bg-brand-soft ' +
    'disabled:border-line disabled:bg-surface-soft disabled:text-[var(--color-text-tertiary)]',
  ghost:
    'border border-transparent bg-transparent text-ink-soft ' +
    'enabled:hover:bg-surface-soft enabled:hover:text-ink ' +
    'enabled:active:scale-[0.98] enabled:active:bg-brand-soft ' +
    'disabled:bg-transparent disabled:text-[var(--color-text-tertiary)]',
};

const legacyVariant: Record<LegacyVariant, ButtonVariant> = {
  accent: 'primary',
  outline: 'secondary',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3',
  md: 'h-10 px-4',
  lg: 'h-11 px-5',
};

function Spinner() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-4 w-4 animate-spin"
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  loading = false,
  disabled = false,
  ref,
  children,
  ...props
}: ButtonProps) {
  const resolvedVariant: ButtonVariant =
    variant === 'accent' || variant === 'outline' ? legacyVariant[variant] : variant;
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`relative inline-flex shrink-0 items-center justify-center gap-2 rounded-field text-body-strong font-semibold transition-[background-color,border-color,color,transform] duration-[var(--motion-hover)] ease-out focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transform-none motion-reduce:transition-none disabled:cursor-not-allowed ${variants[resolvedVariant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
          <Spinner />
        </span>
      ) : null}
      <span className={`inline-flex items-center justify-center gap-2 ${loading ? 'invisible' : ''}`}>
        {children as ReactNode}
      </span>
    </button>
  );
}
