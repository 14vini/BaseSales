'use client';

import type { ReactNode } from 'react';

type ToastTone = 'success' | 'error' | 'warning' | 'info';

type ToastProps = {
  tone: ToastTone;
  message: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
};

/* Solid fills + a tokenized foreground — no tinted translucent cards. */
const toneClass: Record<ToastTone, string> = {
  success: 'bg-success text-on-success',
  error: 'bg-danger text-on-danger',
  warning: 'bg-warning text-on-warning',
  info: 'bg-info text-on-info',
};

function ToneIcon({ tone }: { tone: ToastTone }) {
  const iconClass = 'h-4 w-4 shrink-0';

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
}: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`toast-in fixed inset-x-4 bottom-4 z-50 mx-auto flex w-fit max-w-sm items-start gap-2.5 rounded-field px-3.5 py-3 text-[13px] font-semibold shadow-soft sm:inset-x-auto sm:bottom-6 sm:right-6 sm:mx-0 ${toneClass[tone]}`}
    >
      <ToneIcon tone={tone} />
      <span className="min-w-0 flex-1 leading-snug">{message}</span>
      {action ? <span className="shrink-0">{action}</span> : null}
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="-my-0.5 -mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-full opacity-75 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-reduce:transition-none"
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
