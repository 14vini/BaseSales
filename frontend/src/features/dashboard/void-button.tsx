'use client';

import { useState } from 'react';
import { voidSale } from '@/app/actions';

export default function VoidButton({ saleId }: { saleId: string }) {
  const [isPending, setIsPending] = useState(false);
  const [voided, setVoided] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);

  async function voidCurrentSale() {
    const reason = window.prompt('Reason for voiding this sale?')?.trim();
    if (!reason) return;
    if (reason.length > 200) {
      setFeedback('Reason must be 200 characters or fewer.');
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
      setFeedback(`Voided · ${result.data.restoredUnits} unit(s) restored`);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-x-2 gap-y-0.5">
      <button
        type="button"
        onClick={voidCurrentSale}
        disabled={isPending || voided}
        className="rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? 'Voiding…' : voided ? 'Voided' : 'Void'}
      </button>
      {feedback && (
        <span role={isError ? 'alert' : 'status'} className="text-[11px] text-ink-soft">
          {feedback}
        </span>
      )}
    </span>
  );
}
