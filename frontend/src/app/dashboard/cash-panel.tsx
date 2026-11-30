'use client';

import { useState } from 'react';
import { formatCents } from '@basesales/backend/shared/money';
import { closeCashSession, openCashSession } from '@/app/actions';

type Field = 'opening' | 'closing';
type Tone = 'neutral' | 'error' | 'warning' | 'success';
type Feedback = { text: string; tone: Tone };

function parseAmount(value: string): number | null {
  const text = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const cents = Math.round(Number(text) * 100);
  if (!Number.isSafeInteger(cents) || cents < 0 || cents > 1_000_000) return null;
  return cents;
}

export default function CashPanel() {
  const [opening, setOpening] = useState('');
  const [closing, setClosing] = useState('');
  const [pending, setPending] = useState<Field | null>(null);
  const [feedback, setFeedback] = useState<Feedback>({ text: '', tone: 'neutral' });

  async function submit(field: Field) {
    const cents = parseAmount(field === 'opening' ? opening : closing);
    if (cents === null) {
      setFeedback({ text: `Enter a valid ${field} amount.`, tone: 'error' });
      return;
    }

    setPending(field);
    setFeedback({ text: '', tone: 'neutral' });
    try {
      const response =
        field === 'opening' ? await openCashSession(cents) : await closeCashSession(cents);
      if (!response.ok) {
        setFeedback({ text: response.error, tone: 'error' });
        return;
      }
      const data = response.data;
      if (field === 'opening') {
        setFeedback({ text: `Opened ${formatCents(data.openingCents)}.`, tone: 'neutral' });
        return;
      }

      const difference = data.differenceCents ?? 0;
      if (difference !== 0) {
        setFeedback({
          text: `Drawer does not balance · Difference ${formatCents(difference)}.`,
          tone: 'warning',
        });
      } else {
        setFeedback({
          text: `Drawer balances · ${formatCents(data.closingCents ?? data.openingCents)} counted.`,
          tone: 'success',
        });
      }
    } finally {
      setPending(null);
    }
  }

  const buttonClass =
    'rounded-full border border-ink bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none';
  const inputClass =
    'w-24 rounded-full border border-line bg-surface px-3 py-1.5 text-sm tabular-nums text-ink placeholder:text-ink-soft';

  return (
    <section aria-label="Cash drawer" className="rounded-tile border border-line bg-surface-soft p-4">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
          Cash drawer
        </h2>
        <span className="text-xs text-ink-soft">Amounts in major currency units</span>
      </header>
      <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
        <label className="flex items-center gap-2 text-xs text-ink-soft">
          Opening
          <input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            aria-label="Opening amount"
            placeholder="0.00"
            value={opening}
            onChange={(event) => setOpening(event.target.value)}
            disabled={pending !== null}
            className={inputClass}
          />
        </label>
        <button
          type="button"
          onClick={() => submit('opening')}
          disabled={pending !== null}
          className={buttonClass}
        >
          {pending === 'opening' ? 'Opening…' : 'Open'}
        </button>
        <span aria-hidden="true" className="mb-1.5 h-4 w-px bg-line" />
        <label className="flex items-center gap-2 text-xs text-ink-soft">
          Closing
          <input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            aria-label="Closing amount"
            placeholder="0.00"
            value={closing}
            onChange={(event) => setClosing(event.target.value)}
            disabled={pending !== null}
            className={inputClass}
          />
        </label>
        <button
          type="button"
          onClick={() => submit('closing')}
          disabled={pending !== null}
          className={buttonClass}
        >
          {pending === 'closing' ? 'Closing…' : 'Close'}
        </button>
      </div>

      {feedback.tone === 'warning' ? (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-tile border border-line bg-page-deep px-3 py-2 text-xs font-semibold text-ink shadow-soft"
        >
          <span
            aria-hidden="true"
            className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold text-white"
          >
            !
          </span>
          {feedback.text}
        </div>
      ) : feedback.tone === 'success' ? (
        <p role="status" className="mt-2 flex min-h-4 items-center gap-2 text-xs text-success">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
          {feedback.text}
        </p>
      ) : (
        <p
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className="mt-2 min-h-4 text-xs text-ink-soft tabular-nums"
        >
          {feedback.text}
        </p>
      )}
    </section>
  );
}
