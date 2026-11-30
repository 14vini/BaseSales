'use client';

import { useEffect } from 'react';
import type { ReactNode } from 'react';
import Toast, { type ToastTone } from './Toast';

export type ToastItem = {
  id: string;
  tone: ToastTone;
  message: ReactNode;
  action?: ReactNode;
};

export type ToastHostProps = {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  /** Auto-dismiss delay in ms (default ~4s). */
  duration?: number;
  className?: string;
};

const DEFAULT_DURATION = 4000;

function ToastEntry({
  toast,
  duration,
  onDismiss,
}: {
  toast: ToastItem;
  duration: number;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), duration);
    return () => clearTimeout(timer);
  }, [toast.id, duration, onDismiss]);

  return (
    <Toast
      tone={toast.tone}
      message={toast.message}
      action={toast.action}
      onDismiss={() => onDismiss(toast.id)}
      floating={false}
    />
  );
}

/** Stacks at most three toasts, newest last, with an 8px gap. */
export default function ToastHost({
  toasts,
  onDismiss,
  duration = DEFAULT_DURATION,
  className = '',
}: ToastHostProps) {
  const visible = toasts.slice(-3);
  if (visible.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Notifications"
      className={`pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[360px] ${className}`}
    >
      {visible.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastEntry toast={toast} duration={duration} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
}
