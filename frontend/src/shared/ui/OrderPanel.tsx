'use client';

import type { ReactNode } from 'react';
import Button from './Button';
import Panel from './Panel';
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
    <section aria-label="Current sale">
      <Panel radius="card" className="flex flex-col">
        <header className="flex items-center justify-between gap-3">
          <h2 className="text-body-strong text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClear}
            className="text-caption text-ink-soft transition-colors hover:text-ink motion-reduce:transition-none"
          >
            Clear All
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="mt-3">
            <p className="text-caption font-medium text-ink">No items yet</p>
            <p className="mt-0.5 text-micro font-normal tracking-normal text-ink-soft">
              Add products to start an order.
            </p>
          </div>
        ) : (
          <ul className="rail-scroll mt-3 max-h-44 divide-y divide-line overflow-x-hidden overflow-y-auto overscroll-contain xl:max-h-64">
            {lines.map((line) => (
              <li key={line.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <img
                  src={line.imageUrl || placeholderFor(line.category)}
                  alt={line.name}
                  loading="lazy"
                  className="tile-gradient h-11 w-11 shrink-0 rounded-field object-cover ring-1 ring-line"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-strong text-ink">{line.name}</p>
                  <p className="truncate text-caption text-ink-soft">{line.subtitle}</p>
                  <p className="text-body font-semibold text-ink tabular-nums">{line.priceLabel}</p>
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

        <div className="mt-3 border-t border-line pt-3 text-body">
          <div className="flex items-center justify-between gap-3 py-1">
            <span className="text-caption text-ink-soft">Subtotal</span>
            <span className="font-medium text-ink tabular-nums">{subtotalLabel}</span>
          </div>
          {children}
          {taxLabel && (
            <div className="flex items-center justify-between gap-3 py-1">
              <span className="text-caption text-ink-soft">Tax</span>
              <span className="text-ink tabular-nums">{taxLabel}</span>
            </div>
          )}
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-3">
            <span className="text-body-strong text-ink">Total</span>
            <span className="text-title font-bold text-ink tabular-nums">{totalLabel}</span>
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
      </Panel>
    </section>
  );
}
