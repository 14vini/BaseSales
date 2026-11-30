'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { voidSale } from '@/app/actions';

const PRESET_REASONS = ['Wrong item', 'Wrong price', 'Customer cancelled', 'Other'] as const;
const MAX_REASON_LENGTH = 200;
const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function VoidButton({ saleId }: { saleId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preset, setPreset] = useState('');
  const [note, setNote] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [voided, setVoided] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    if (!dialog) return;

    const focusable = () => Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
    focusable()[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog?.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog?.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      trigger?.focus();
    };
  }, [isOpen]);

  function openDialog() {
    setFeedback('');
    setIsError(false);
    setIsOpen(true);
  }

  async function confirmVoid() {
    const reason = [preset, note.trim()].filter(Boolean).join(' — ');
    if (!reason) {
      setFeedback('Select a reason or add a note.');
      setIsError(true);
      return;
    }
    if (reason.length > MAX_REASON_LENGTH) {
      setFeedback(`Reason must be ${MAX_REASON_LENGTH} characters or fewer.`);
      setIsError(true);
      return;
    }

    setIsOpen(false);
    setIsPending(true);
    setFeedback('');
    setIsError(false);
    try {
      const result = await voidSale({ saleId, reason });
      if (!result.ok) {
        setFeedback(result.error);
        setIsError(true);
        return;
      }
      setVoided(true);
      setFeedback(`Voided · ${result.data.restoredUnits} unit(s) restored`);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-x-2 gap-y-0.5">
      <button
        ref={triggerRef}
        type="button"
        onClick={openDialog}
        disabled={isPending || voided}
        className="rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
      >
        {isPending ? 'Voiding…' : voided ? 'Voided' : 'Void'}
      </button>
      {feedback && (
        <span
          role={isError ? 'alert' : 'status'}
          className={`text-[11px] font-medium ${isError ? 'text-danger' : 'text-success'}`}
        >
          {feedback}
        </span>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            className="w-full max-w-sm rounded-card border border-line bg-surface p-5 shadow-soft"
          >
            <h2 id={titleId} className="text-base font-bold text-ink">
              Void this sale?
            </h2>
            <p id={descriptionId} className="mt-1 text-xs text-ink-soft">
              The sale will be marked as voided and its stock restored.
            </p>

            <fieldset className="mt-4">
              <legend className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                Reason
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {PRESET_REASONS.map((item) => (
                  <label key={item} className="cursor-pointer">
                    <input
                      type="radio"
                      name={`void-reason-${saleId}`}
                      value={item}
                      checked={preset === item}
                      onChange={() => {
                        setPreset(item);
                        setIsError(false);
                      }}
                      className="peer sr-only"
                    />
                    <span className="inline-flex rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink motion-reduce:transition-none">
                      {item}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="mt-4 block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                Note <span className="font-normal normal-case tracking-normal">(optional)</span>
              </span>
              <textarea
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Add any details…"
                className="mt-2 w-full rounded-field border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-soft focus:border-ink"
              />
            </label>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink motion-reduce:transition-none"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmVoid}
                className="rounded-full border border-ink bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-ink/90 motion-reduce:transition-none"
              >
                Confirm void
              </button>
            </div>
          </div>
        </div>
      )}
    </span>
  );
}
