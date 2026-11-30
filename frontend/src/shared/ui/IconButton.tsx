'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  children: ReactNode;
  size?: 'sm' | 'md';
  /** Spinner + aria-busy; replaces the icon without changing the box size. */
  loading?: boolean;
};

const sizes = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
};

function Spinner() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-3.5 w-3.5 animate-spin"
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function IconButton({
  label,
  children,
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  loading = false,
  onClick,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onClick}
      className={`grid shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition-[background-color,border-color,color,transform] duration-[var(--motion-hover)] ease-out enabled:hover:border-line-strong enabled:hover:bg-surface-soft enabled:hover:text-ink enabled:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transform-none motion-reduce:transition-none disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-soft disabled:text-[var(--color-text-tertiary)] ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? <Spinner /> : children}
    </button>
  );
}
