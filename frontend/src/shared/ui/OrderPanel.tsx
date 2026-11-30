'use client';

import type { ReactNode } from 'react';
import Button from './Button';
import EmptyState from './EmptyState';
import QtyStepper from './QtyStepper';

type OrderLine = {
  id: string;
  name: string;
  subtitle: string;
  priceLabel: string;
  quantity: number;
  max: number;
};

type OrderPanelProps = {
  title: string;
  lines: OrderLine[];
  subtotalLabel: string;
  taxLabel?: string;
  totalLabel: string;
  onClear: () => void;
  onChangeQty: (id: string, quantity: number) => void;
  primaryLabel: string;
  onPrimary: () => void;
  disabled?: boolean;
  children?: ReactNode;
};

export default function OrderPanel({
  title,
  lines,
  subtotalLabel,
  taxLabel,
  totalLabel,
  onClear,
  onChangeQty,
  primaryLabel,
  onPrimary,
  disabled = false,
  children,
}: OrderPanelProps) {
  return (
    <section className="rounded-card border border-line bg-surface p-5 shadow-soft">
      <header className="flex items-center justify-between gap-3">
        <h2 className="font-bold text-ink">{title}</h2>
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-ink-soft transition-colors hover:text-ink"
        >
          Clear All
        </button>
      </header>

      {lines.length === 0 ? (
        <EmptyState
          className="mt-4"
          title="No items yet"
          description="Add products to start an order."
        />
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {lines.map((line) => (
            <li key={line.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span
                aria-hidden="true"
                className="tile-gradient grid h-10 w-10 shrink-0 place-items-center rounded-field text-sm font-bold text-ink/70"
              >
                {line.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{line.name}</p>
                <p className="truncate text-xs text-ink-soft">{line.subtitle}</p>
                <p className="text-sm font-bold text-ink">{line.priceLabel}</p>
              </div>
              <QtyStepper
                value={line.quantity}
                max={line.max}
                label={line.name}
                onChange={(quantity) => onChangeQty(line.id, quantity)}
              />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 rounded-tile border border-line bg-surface-soft p-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-ink-soft">Subtotal</span>
          <span className="font-semibold text-ink">{subtotalLabel}</span>
        </div>
        {children}
        {taxLabel && (
          <div className="mt-1.5 flex items-center justify-between gap-3">
            <span className="text-ink-soft">Tax</span>
            <span className="text-ink">{taxLabel}</span>
          </div>
        )}
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="font-semibold text-ink">Total</span>
          <span className="text-lg font-bold text-ink">{totalLabel}</span>
        </div>
      </div>

      <Button className="mt-4 w-full rounded-full!" onClick={onPrimary} disabled={disabled}>
        {primaryLabel}
      </Button>
    </section>
  );
}
