'use client';

import { useState } from 'react';
import { voidSale } from '@/app/actions';
import Badge from '@/shared/ui/Badge';
import Button from '@/shared/ui/Button';
import Dialog from '@/shared/ui/Dialog';

const PRESET_REASONS = ['Wrong item', 'Wrong price', 'Customer cancelled', 'Other'] as const;
const MAX_REASON_LENGTH = 200;

export default function VoidButton({ saleId }: { saleId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preset, setPreset] = useState('');
  const [note, setNote] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [voided, setVoided] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);

  const reason = [preset, note.trim()].filter(Boolean).join(' — ');

  async function confirmVoid() {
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
      setIsOpen(false);
      setFeedback(`Voided · ${result.data.restoredUnits} unit(s) restored`);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
      {voided ? (
        <Badge tone="neutral">Voided</Badge>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setFeedback('');
            setIsError(false);
            setIsOpen(true);
          }}
          disabled={isPending}
          loading={isPending}
        >
          Void
        </Button>
      )}

      {feedback && !isError && (
        <span role="status" className="text-caption text-ink-soft">
          {feedback}
        </span>
      )}

      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Void this sale?"
        description="The sale will be marked as voided and its stock restored."
        confirmLabel="Confirm void"
        cancelLabel="Cancel"
        tone="destructive"
        loading={isPending}
        closeOnBackdrop={!isPending}
        closeOnEscape={!isPending}
        onConfirm={confirmVoid}
      >
        <fieldset>
          <legend className="text-micro text-ink-soft">Reason</legend>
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
                <span className="inline-flex rounded-chip border border-line px-3 py-1.5 text-caption text-ink-soft transition-colors duration-[var(--motion-hover)] hover:border-line-strong hover:text-ink peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-brand-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand motion-reduce:transition-none">
                  {item}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="mt-4 block">
          <span className="text-micro text-ink-soft">
            Note{' '}
            <span className="font-normal tracking-normal">(optional)</span>
          </span>
          <textarea
            rows={2}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Add any details…"
            className="mt-2 w-full rounded-field border border-line bg-surface px-3 py-2 text-body text-ink placeholder:text-ink-soft transition-[border-color,box-shadow] duration-[var(--motion-hover)] focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-soft motion-reduce:transition-none"
          />
        </label>

        {isError && feedback && (
          <p role="alert" className="mt-3 text-caption font-semibold text-danger">
            {feedback}
          </p>
        )}
      </Dialog>
    </div>
  );
}
