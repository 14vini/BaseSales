'use client';

import { useEffect, useState } from 'react';
import type { SaleHistoryView } from '@basesales/backend';
import { getPaymentMethodLabel } from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { getSalesHistory } from '@/app/actions';
import Badge from '@/shared/ui/Badge';
import EmptyState from '@/shared/ui/EmptyState';
import Skeleton from '@/shared/ui/Skeleton';
import ToastHost from '@/shared/ui/ToastHost';
import ReceiptDetail from './receipt-detail';
import { dateTimeLabel, serviceLabel, shortId } from './labels';

const HISTORY_LIMIT = 50;

/* Shared column template so the header, real rows and skeletons line up. */
const COLUMNS =
  'sm:grid-cols-[72px_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_64px_104px]';

const SKELETON_CELLS = [
  { order: 'order-1 sm:order-1', width: '70%' },
  { order: 'order-2 sm:order-6', width: '80%' },
  { order: 'order-3 sm:order-2', width: '85%' },
  { order: 'order-4 sm:order-3', width: '60%' },
  { order: 'order-5 sm:order-4', width: '65%' },
  { order: 'order-6 sm:order-5', width: '40%' },
] as const;

function Cell({
  label,
  order,
  children,
  className = '',
}: {
  label: string;
  order: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`min-w-0 ${order} ${className}`}>
      <span className="block text-micro text-ink-soft sm:hidden">{label}</span>
      {children}
    </span>
  );
}

function SkeletonRow() {
  return (
    <div
      aria-hidden="true"
      className={`grid grid-cols-2 gap-x-3 gap-y-2 border-b border-line px-4 py-3 sm:items-center sm:gap-y-0 ${COLUMNS}`}
    >
      {SKELETON_CELLS.map((cell) => (
        <span key={cell.order} className={`min-w-0 ${cell.order}`}>
          <Skeleton variant="line" width={cell.width} />
        </span>
      ))}
    </div>
  );
}

export default function SalesHistory() {
  const [sales, setSales] = useState<SaleHistoryView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await getSalesHistory(HISTORY_LIMIT);
        if (!active) return;
        if (result.ok) setSales(result.data);
        else setError(result.error);
      } catch {
        if (active) setError('Could not load sales history.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto grid min-w-0 max-w-6xl items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section
        aria-label="Sales history"
        className="min-w-0 overflow-hidden rounded-panel border border-line bg-surface"
      >
        <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line px-4 py-3">
          <h2 className="text-micro text-ink-soft">Recent sales</h2>
          {loading ? (
            <span className="text-caption text-ink-soft">Loading…</span>
          ) : (
            <Badge tone="neutral" className="tabular-nums">
              {sales.length} of {HISTORY_LIMIT}
            </Badge>
          )}
        </header>

        <div
          aria-hidden="true"
          className={`hidden border-b border-line px-4 py-2 text-micro text-ink-soft sm:grid sm:gap-x-3 ${COLUMNS}`}
        >
          <span>Sale</span>
          <span>Date / time</span>
          <span>Service</span>
          <span>Payment</span>
          <span>Items</span>
          <span className="text-right">Total</span>
        </div>

        {loading && (
          <div role="status" aria-live="polite">
            <p className="border-b border-line px-4 py-2 text-caption text-ink-soft">
              Loading recent sales…
            </p>
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonRow key={index} />
            ))}
          </div>
        )}

        {!loading && sales.length === 0 && !error && (
          <div className="border-b border-line px-4 py-8">
            <EmptyState
              title="No sales recorded yet."
              description="Completed sales will appear here."
              className="text-center"
            />
          </div>
        )}

        {!loading && sales.length > 0 && (
          <ul>
            {sales.map((sale) => {
              const selected = selectedId === sale.id;
              return (
                <li key={sale.id} className="min-w-0 border-b border-line last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setSelectedId(sale.id)}
                    aria-pressed={selected}
                    title={`View receipt for sale ${sale.id}`}
                    className={`grid w-full min-w-0 grid-cols-2 gap-x-3 gap-y-1.5 px-4 py-3 text-left transition-colors duration-[var(--motion-hover)] hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand motion-reduce:transition-none sm:items-center sm:gap-y-0 ${COLUMNS} ${
                      selected ? 'bg-brand-soft' : ''
                    }`}
                  >
                    <Cell label="Sale" order="order-1 sm:order-1">
                      <span className="block truncate font-mono text-caption font-semibold text-brand-ink">
                        #{shortId(sale.id)}
                      </span>
                    </Cell>
                    <Cell
                      label="Total"
                      order="order-2 sm:order-6"
                      className="text-right sm:text-left"
                    >
                      <span className="block truncate text-body-strong tabular-nums text-ink">
                        {formatCents(sale.totalCents)}
                      </span>
                    </Cell>
                    <Cell label="Date / time" order="order-3 sm:order-2">
                      <span className="block truncate text-caption text-ink">
                        {dateTimeLabel(sale.createdAt)}
                      </span>
                    </Cell>
                    <Cell label="Service" order="order-4 sm:order-3">
                      <span className="block truncate text-caption text-ink">
                        {serviceLabel(sale.serviceType)}
                      </span>
                    </Cell>
                    <Cell label="Payment" order="order-5 sm:order-4">
                      <span className="block truncate text-caption text-ink">
                        {getPaymentMethodLabel(sale.paymentMethod)}
                      </span>
                    </Cell>
                    <Cell label="Items" order="order-6 sm:order-5">
                      <span className="block truncate text-caption tabular-nums text-ink">
                        {sale.itemCount}
                      </span>
                    </Cell>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <aside className="min-w-0 lg:sticky lg:top-28">
        <ReceiptDetail saleId={selectedId} onClose={() => setSelectedId(null)} />
      </aside>

      {error && (
        <ToastHost
          toasts={[{ id: 'sales-history-error', tone: 'error', message: error }]}
          onDismiss={() => setError('')}
        />
      )}
    </div>
  );
}
