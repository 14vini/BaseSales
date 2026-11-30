'use client';

import { useEffect, useId, useRef } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import Button from './Button';

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const scrimStyle = {
  '--color-scrim': 'rgb(28 28 26 / 0.45)',
  '--color-scrim-dark': 'rgb(0 0 0 / 0.65)',
} as CSSProperties;

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Replaces the default cancel/confirm footer when supplied. */
  actions?: ReactNode;
  onConfirm?: () => void | Promise<void>;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  tone?: 'default' | 'destructive';
  /** Keeps the confirm action disabled until the caller's input is valid. */
  disabled?: boolean;
  /** Spinner on confirm; blocks both actions while true. */
  loading?: boolean;
  /** Focused on open; defaults to the safe (cancel) action. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  className?: string;
};

export default function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  actions,
  onConfirm,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  disabled = false,
  loading = false,
  initialFocusRef,
  closeOnBackdrop = true,
  closeOnEscape = true,
  className = '',
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const onCloseRef = useRef(onClose);
  const escapeRef = useRef(closeOnEscape);
  onCloseRef.current = onClose;
  escapeRef.current = closeOnEscape;

  useEffect(() => {
    if (!open) return;
    const dialogElement = dialogRef.current;
    if (!dialogElement) return;
    const dialog: HTMLDivElement = dialogElement;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusable = () => Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));

    (initialFocusRef?.current ?? cancelRef.current ?? focusable()[0] ?? dialog).focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && escapeRef.current) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [open, initialFocusRef]);

  if (!open) return null;

  const destructive = tone === 'destructive';

  return (
    <div
      style={scrimStyle}
      onMouseDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--color-scrim)] p-4 dark:bg-[var(--color-scrim-dark)]"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={`w-full max-w-[480px] rounded-panel border border-line bg-surface p-6 shadow-2 ${className}`}
      >
        <h2 id={titleId} className="text-title text-ink">
          {title}
        </h2>
        {description ? (
          <p id={descriptionId} className="mt-1 text-caption text-ink-soft">
            {description}
          </p>
        ) : null}
        {children ? <div className="mt-4 text-body text-ink">{children}</div> : null}
        <div className="mt-6 flex items-center justify-end gap-2">
          {actions ?? (
            <>
              <Button ref={cancelRef} variant="secondary" size="sm" onClick={onClose} disabled={loading}>
                {cancelLabel}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => void onConfirm?.()}
                disabled={disabled}
                loading={loading}
                className={destructive ? 'border-danger! bg-danger! text-on-danger! enabled:hover:bg-danger/90! enabled:active:bg-danger/80!' : ''}
              >
                {confirmLabel}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
