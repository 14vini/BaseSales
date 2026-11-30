'use client';

import { useEffect, useState } from 'react';
import type { SaleHistoryView } from '@basesales/backend';
import { getPaymentMethodLabel } from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { getSalesHistory } from '@/app/actions';
import Skeleton from '@/shared/ui/Skeleton';
import Toast from '@/shared/ui/Toast';
import ReceiptDetail from './receipt-detail';
import { dateTimeLabel, serviceLabel, shortId } from './labels';

const HISTORY_LIMIT = 50;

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
      <span className="block text-[10px] uppercase tracking-[0.12em] text-ink-soft sm:hidden">
        {label}
      </span>
      {children}
    </span>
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
    <div className="mx-auto grid min-w-0 max-w-6xl items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section aria-label="Sales history" className="min-w-0 overflow-hidden rounded-tile border border-line bg-surface">
        <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line px-4 py-3">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
            Recent sales
          </h2>
          <span className="text-[11px] tabular-nums text-ink-soft">
            {loading ? 'Loading…' : `${sales.length} of ${HISTORY_LIMIT}`}
          </span>
        </header>

        <div className="hidden sm:grid sm:grid-cols-[72px_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_64px_104px] sm:gap-x-3 sm:border-b sm:border-line sm:px-4 sm:py-2 sm:text-[10px] sm:font-semibold sm:uppercase sm:tracking-[0.12em] sm:text-ink-soft">
          <span>Sale</span>
          <span>Date / time</span>
          <span>Service</span>
          <span>Payment</span>
          <span>Items</span>
          <span className="text-right">Total</span>
        </div>

        {loading && (
          <ul aria-busy="true" className="divide-y divide-line">
            {Array.from({ length: 5 }).map((_, index) => (
              <li key={index} className="px-4 py-3">
                <Skeleton variant="line" />
                <Skeleton variant="line" width="65%" className="mt-2" />
              </li>
            ))}
          </ul>
        )}

        {!loading && sales.length === 0 && !error && (
          <p className="border-b border-line px-4 py-10 text-center text-sm text-ink-soft">
            No sales recorded yet.
          </p>
        )}

        {!loading && sales.length > 0 && (
          <ul className="divide-y divide-line">
            {sales.map((sale) => (
              <li key={sale.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedId(sale.id)}
                  aria-pressed={selectedId === sale.id}
                  title={`View receipt for sale ${sale.id}`}
                  className={`grid w-full min-w-0 grid-cols-2 gap-x-3 gap-y-1.5 px-4 py-3 text-left transition-colors hover:bg-surface-soft motion-reduce:transition-none sm:grid-cols-[72px_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_64px_104px] sm:gap-y-0 ${
                    selectedId === sale.id ? 'bg-success-soft' : ''
                  }`}
                >
                  <Cell label="Sale" order="order-1 sm:order-1">
                    <span className="block truncate font-mono text-xs font-semibold text-success">
                      #{shortId(sale.id)}
                    </span>
                  </Cell>
                  <Cell
                    label="Total"
                    order="order-2 sm:order-6"
                    className="text-right sm:text-left"
                  >
                    <span className="block truncate text-sm font-bold tabular-nums text-ink">
                      {formatCents(sale.totalCents)}
                    </span>
                  </Cell>
                  <Cell label="Date / time" order="order-3 sm:order-2">
                    <span className="block truncate text-xs text-ink">
                      {dateTimeLabel(sale.createdAt)}
                    </span>
                  </Cell>
                  <Cell label="Service" order="order-4 sm:order-3">
                    <span className="block truncate text-xs text-ink">
                      {serviceLabel(sale.serviceType)}
                    </span>
                  </Cell>
                  <Cell label="Payment" order="order-5 sm:order-4">
                    <span className="block truncate text-xs text-ink">
                      {getPaymentMethodLabel(sale.paymentMethod)}
                    </span>
                  </Cell>
                  <Cell label="Items" order="order-6 sm:order-5">
                    <span className="block truncate text-xs tabular-nums text-ink">
                      {sale.itemCount}
                    </span>
                  </Cell>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="min-w-0 lg:sticky lg:top-28">
        <ReceiptDetail saleId={selectedId} onClose={() => setSelectedId(null)} />
      </aside>

      {error && (
        <Toast tone="error" message={error} onDismiss={() => setError('')} />
      )}
    </div>
  );
}
