'use client';

import { useEffect, useRef, useState } from 'react';
import type { DashboardSale } from '@basesales/backend';
import { getPaymentMethodLabel } from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { getRecentSales } from '@/app/actions';
import VoidButton from '@/features/dashboard/void-button';
import EmptyState from '@/shared/ui/EmptyState';

const POLL_MS = 20_000;

export default function LiveSales({ initialSales }: { initialSales: DashboardSale[] }) {
  const [sales, setSales] = useState(initialSales);
  const busyRef = useRef(false);

  useEffect(() => {
    let active = true;
    let timer: number | null = null;

    async function refresh() {
      if (busyRef.current || document.hidden) return;
      busyRef.current = true;
      try {
        const result = await getRecentSales();
        if (active && result.ok && !document.hidden) setSales(result.data);
      } catch {
        // Keep the last known list on failure.
      } finally {
        busyRef.current = false;
      }
    }

    function syncPolling(refreshNow: boolean) {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
      if (document.hidden) return;
      if (refreshNow) void refresh();
      timer = window.setInterval(() => {
        void refresh();
      }, POLL_MS);
    }

    function onVisibility() {
      syncPolling(!document.hidden);
    }

    syncPolling(false);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisibility);
      if (timer !== null) window.clearInterval(timer);
    };
  }, []);

  const labelClass =
    'text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft';

  return (
    <div className="mt-5 border-t border-line pt-4">
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className={labelClass}>Recent sales</h2>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-soft">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-success animate-pulse motion-reduce:animate-none"
            />
            Live
          </span>
          <span className="text-[11px] tabular-nums text-ink-soft">
            {sales.length} sale(s)
          </span>
        </div>
      </header>
      {sales.length === 0 ? (
        <EmptyState title="No sales today yet." />
      ) : (
        <ul className="divide-y divide-line">
          {sales.map((sale, index) => (
            <li
              key={sale.id}
              className="category-enter py-2.5"
              style={{ animationDelay: `${Math.min(index, 9) * 40}ms` }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="text-[13px] font-semibold tabular-nums text-ink">
                  {new Date(sale.createdAt).toLocaleTimeString()}
                </span>
                <div className="flex flex-wrap items-baseline justify-end gap-x-3 gap-y-0.5">
                  <span className="text-sm font-bold tabular-nums text-ink">
                    {formatCents(sale.totalCents)}
                  </span>
                  <VoidButton saleId={sale.id} />
                </div>
              </div>
              <p className="mt-1 text-[11px] text-ink-soft">
                {getPaymentMethodLabel(sale.paymentMethod)}
              </p>
              <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-ink-soft">
                {sale.items.map((item, itemIndex) => (
                  <li key={`${sale.id}-${itemIndex}`}>
                    {item.quantity} × {item.name}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
