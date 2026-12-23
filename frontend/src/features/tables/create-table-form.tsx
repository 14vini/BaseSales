'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createTable } from '@/app/actions';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Panel from '@/shared/ui/Panel';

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

  const disabled = !canCreate || isPending;

  return (
    <form onSubmit={submit} aria-label="Create a table">
      <Panel className="space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <Input
            id="table-number"
            label="Number"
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
            disabled={disabled}
            containerClassName="w-28"
          />
          <Input
            id="table-label"
            label="Label"
            type="text"
            maxLength={80}
            value={label}
            onChange={(event) => {
              setLabel(event.target.value);
              setNotice(null);
            }}
            placeholder="Window side"
            disabled={disabled}
            containerClassName="min-w-0 flex-1 sm:max-w-xs"
          />
          <Button type="submit" variant="primary" disabled={disabled} loading={isPending}>
            Add table
          </Button>
        </div>

        {notice ? (
          <p
            role="status"
            aria-live="polite"
            className={`text-caption ${notice.tone === 'error' ? 'text-danger' : 'text-brand'}`}
          >
            {notice.text}
          </p>
        ) : null}
        {!canCreate ? (
          <p className="text-caption text-ink-soft">Admin access is required to add tables.</p>
        ) : null}
      </Panel>
    </form>
  );
}
