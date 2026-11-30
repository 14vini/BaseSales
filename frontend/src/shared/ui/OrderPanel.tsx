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
  imageUrl?: string | null;
  category?: string;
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
  busy?: boolean;
  success?: boolean;
  children?: ReactNode;
};

function placeholderFor(category?: string) {
  const key = category?.trim().toLocaleLowerCase() ?? '';
  const known = ['cakes', 'breads', 'coffee', 'other'];
  return `/products/${known.includes(key) ? key : 'other'}.svg`;
}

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
  busy = false,
  success = false,
  children,
}: OrderPanelProps) {
  const state = success ? 'success' : busy ? 'processing' : 'idle';

  return (
    <section className="border-y border-line py-3">
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        <button
          type="button"
          onClick={onClear}
          className="text-sm text-ink-soft transition-colors hover:text-brand-ink"
        >
          Clear All
        </button>
      </header>

      {lines.length === 0 ? (
        <EmptyState
          className="mt-3 !rounded-none !border-0 !bg-transparent !px-0 !py-3"
          title="No items yet"
          description="Add products to start an order."
        />
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {lines.map((line) => (
            <li key={line.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <img
                src={line.imageUrl || placeholderFor(line.category)}
                alt={line.name}
                loading="lazy"
                className="tile-gradient h-11 w-11 shrink-0 rounded-field object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold text-ink">{line.name}</p>
                <p className="truncate text-sm text-ink-soft">{line.subtitle}</p>
                <p className="text-[15px] font-bold text-brand-ink">{line.priceLabel}</p>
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

      <div className="mt-3 border-t border-line pt-3 text-[15px]">
        <div className="flex items-center justify-between gap-3 py-1">
          <span className="text-ink-soft">Subtotal</span>
          <span className="font-medium text-ink tabular-nums">{subtotalLabel}</span>
        </div>
        {children}
        {taxLabel && (
          <div className="flex items-center justify-between gap-3 py-1">
            <span className="text-ink-soft">Tax</span>
            <span className="text-ink tabular-nums">{taxLabel}</span>
          </div>
        )}
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="text-base font-semibold text-ink">Total</span>
          <span className="text-xl font-bold text-ink tabular-nums">{totalLabel}</span>
        </div>
      </div>

      <Button
        className="pay-button mt-3 w-full rounded-full!"
        onClick={onPrimary}
        disabled={disabled}
        data-state={state}
      >
        {success && (
          <svg className="pay-check" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 12.5l5 5L20 6.5" />
          </svg>
        )}
        <span className="pay-button-label">
          {success ? 'Sale confirmed' : primaryLabel}
        </span>
      </Button>
    </section>
  );
}
