'use client';

import type { ReactNode } from 'react';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export type ToastProps = {
  tone: ToastTone;
  message: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  /** Standalone toasts float bottom-right; ToastHost renders them inline. */
  floating?: boolean;
  className?: string;
};

/* Soft semantic accents: coloured icon + 3px bar on a neutral surface. */
const toneClass: Record<ToastTone, { icon: string; bar: string }> = {
  success: { icon: 'text-brand', bar: 'bg-brand' },
  error: { icon: 'text-danger', bar: 'bg-danger' },
  warning: { icon: 'text-warning', bar: 'bg-warning' },
  info: { icon: 'text-info', bar: 'bg-info' },
};

function ToneIcon({ tone }: { tone: ToastTone }) {
  const iconClass = `h-4 w-4 shrink-0 ${toneClass[tone].icon}`;

  if (tone === 'success') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={iconClass}
      >
        <path d="m4.5 10.5 3.5 3.5 7.5-8" />
      </svg>
    );
  }

  if (tone === 'error') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        className={iconClass}
      >
        <circle cx="10" cy="10" r="7.25" />
        <path d="M7.5 7.5l5 5M12.5 7.5l-5 5" />
      </svg>
    );
  }

  if (tone === 'warning') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={iconClass}
      >
        <path d="M10 3.2 18 17H2L10 3.2Z" />
        <path d="M10 8v4.2" />
        <path d="M10 14.8h.01" strokeWidth={2.4} />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      className={iconClass}
    >
      <circle cx="10" cy="10" r="7.25" />
      <path d="M10 9v4.5" />
      <path d="M10 6.5h.01" strokeWidth={2.4} />
    </svg>
  );
}

export function Toast({
  tone,
  message,
  action,
  onDismiss,
  floating = true,
  className = '',
}: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`toast-in relative flex w-full items-start gap-3 overflow-hidden rounded-field border border-line bg-surface px-4 py-3 text-body text-ink shadow-2 ${
        floating
          ? 'fixed inset-x-4 bottom-4 z-50 mx-auto w-fit max-w-sm sm:inset-x-auto sm:bottom-6 sm:right-6 sm:mx-0'
          : ''
      } ${className}`}
    >
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-[3px] ${toneClass[tone].bar}`} />
      <ToneIcon tone={tone} />
      <span className="min-w-0 flex-1 leading-snug">{message}</span>
      {action ? <span className="shrink-0">{action}</span> : null}
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="-my-1 -mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-full text-ink-soft transition-colors duration-[var(--motion-hover)] hover:bg-surface-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transition-none"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            className="h-3.5 w-3.5"
          >
            <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}

export default Toast;
