'use client';

import { useCallback, useState } from 'react';
import { formatCents } from '@basesales/backend/shared/money';
import { closeCashSession, openCashSession } from '@/app/actions';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';
import Panel from '@/shared/ui/Panel';
import ToastHost, { type ToastItem } from '@/shared/ui/ToastHost';

type Field = 'opening' | 'closing';
type FieldError = { field: Field; message: string };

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
  const [fieldError, setFieldError] = useState<FieldError | null>(null);
  const [mismatch, setMismatch] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  function notify(tone: ToastItem['tone'], message: string) {
    setToasts((current) => [
      ...current,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        tone,
        message,
      },
    ]);
  }

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  async function submit(field: Field) {
    const cents = parseAmount(field === 'opening' ? opening : closing);
    if (cents === null) {
      setFieldError({ field, message: `Enter a valid ${field} amount.` });
      return;
    }

    setFieldError(null);
    setMismatch('');
    setPending(field);
    try {
      const response =
        field === 'opening' ? await openCashSession(cents) : await closeCashSession(cents);
      if (!response.ok) {
        notify('error', response.error);
        return;
      }
      const data = response.data;
      if (field === 'opening') {
        notify('success', `Opened ${formatCents(data.openingCents)}.`);
        return;
      }

      const difference = data.differenceCents ?? 0;
      if (difference !== 0) {
        setMismatch(`Drawer does not balance · Difference ${formatCents(difference)}.`);
      } else {
        notify(
          'success',
          `Drawer balances · ${formatCents(data.closingCents ?? data.openingCents)} counted.`,
        );
      }
    } finally {
      setPending(null);
    }
  }

  return (
    <Panel className="h-fit">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-micro text-ink-soft">Cash drawer</h2>
        <span className="text-caption text-ink-soft">Amounts in major units</span>
      </header>

      <div className="space-y-4">
        <div className="space-y-2">
          <Input
            label="Opening"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="0.00"
            value={opening}
            onChange={(event) => {
              setOpening(event.target.value);
              if (fieldError?.field === 'opening') setFieldError(null);
            }}
            disabled={pending !== null}
            error={fieldError?.field === 'opening' ? fieldError.message : undefined}
            className="tabular-nums"
          />
          <Button
            size="sm"
            className="w-full"
            onClick={() => submit('opening')}
            disabled={pending !== null}
            loading={pending === 'opening'}
          >
            Open drawer
          </Button>
        </div>

        <div className="space-y-2 border-t border-line pt-4">
          <Input
            label="Closing"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="0.00"
            value={closing}
            onChange={(event) => {
              setClosing(event.target.value);
              if (fieldError?.field === 'closing') setFieldError(null);
            }}
            disabled={pending !== null}
            error={fieldError?.field === 'closing' ? fieldError.message : undefined}
            className="tabular-nums"
          />
          <Button
            size="sm"
            variant="secondary"
            className="w-full"
            onClick={() => submit('closing')}
            disabled={pending !== null}
            loading={pending === 'closing'}
          >
            Close drawer
          </Button>
        </div>
      </div>

      {mismatch && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-field border border-warning/30 bg-warning-soft px-3 py-2 text-caption font-semibold text-warning"
        >
          <span
            aria-hidden="true"
            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning"
          />
          {mismatch}
        </p>
      )}

      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </Panel>
  );
}
