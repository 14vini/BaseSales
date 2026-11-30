'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createTable } from '@/app/actions';

type Notice = { tone: 'success' | 'error'; text: string };

export default function CreateTableForm({ canCreate }: { canCreate: boolean }) {
  const [number, setNumber] = useState('');
  const [label, setLabel] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canCreate || isPending) return;

    const tableNumber = number.trim();
    const tableLabel = label.trim();
    if (!tableNumber || !tableLabel) {
      setNotice({ tone: 'error', text: 'Enter a number and a label.' });
      return;
    }

    startTransition(async () => {
      try {
        const result = await createTable(tableNumber, tableLabel);
        if (result.ok) {
          setNumber('');
          setLabel('');
          setNotice({ tone: 'success', text: `Table ${tableNumber} added.` });
          router.refresh();
        } else {
          setNotice({ tone: 'error', text: result.error });
        }
      } catch {
        setNotice({ tone: 'error', text: 'Could not add the table. Please try again.' });
      }
    });
  }

  return (
    <form
      onSubmit={submit}
      aria-label="Create a table"
      className="flex flex-wrap items-end gap-3 rounded-tile border border-line bg-surface px-3 py-3"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor="table-number" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
          Number
        </label>
        <input
          id="table-number"
          type="number"
          min={1}
          max={9999}
          inputMode="numeric"
          value={number}
          onChange={(event) => {
            setNumber(event.target.value);
            setNotice(null);
          }}
          placeholder="4"
          disabled={!canCreate || isPending}
          className="w-24 rounded-field border border-line bg-surface px-2.5 py-1.5 text-sm text-ink outline-none placeholder:text-ink-soft focus:border-ink disabled:opacity-50"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:max-w-xs">
        <label htmlFor="table-label" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
          Label
        </label>
        <input
          id="table-label"
          type="text"
          maxLength={80}
          value={label}
          onChange={(event) => {
            setLabel(event.target.value);
            setNotice(null);
          }}
          placeholder="Window side"
          disabled={!canCreate || isPending}
          className="w-full min-w-0 rounded-field border border-line bg-surface px-2.5 py-1.5 text-sm text-ink outline-none placeholder:text-ink-soft focus:border-ink disabled:opacity-50"
        />
      </div>
      <button
        type="submit"
        disabled={!canCreate || isPending}
        className="rounded-full bg-success px-4 py-2 text-xs font-semibold text-on-success transition-colors hover:bg-success/90 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
      >
        {isPending ? 'Adding…' : 'Add table'}
      </button>
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className={`w-full text-xs ${notice.tone === 'error' ? 'text-danger' : 'text-success'}`}
        >
          {notice.text}
        </p>
      )}
      {!canCreate && <p className="w-full text-xs text-ink-soft">Admin access is required to add tables.</p>}
    </form>
  );
}
