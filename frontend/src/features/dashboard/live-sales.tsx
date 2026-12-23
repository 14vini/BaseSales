'use client';

import { useEffect, useRef, useState } from 'react';
import type { DashboardSale } from '@basesales/backend';
import { getPaymentMethodLabel } from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { getRecentSales } from '@/app/actions';
import VoidButton from '@/features/dashboard/void-button';
import Badge from '@/shared/ui/Badge';
import EmptyState from '@/shared/ui/EmptyState';
import Panel from '@/shared/ui/Panel';
import Row from '@/shared/ui/Row';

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

  return (
    <Panel>
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-micro text-ink-soft">Recent sales</h2>
        <Badge tone="brand" dot>
          Live
        </Badge>
      </header>

      {sales.length === 0 ? (
        <EmptyState title="No sales today yet." />
      ) : (
        <div className="-mx-4 [&>div:last-child]:border-b-0">
          {sales.map((sale) => (
            <Row key={sale.id} className="gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-body-strong tabular-nums text-ink">
                    {new Date(sale.createdAt).toLocaleTimeString()}
                  </span>
                  <span className="text-caption text-ink-soft">
                    {getPaymentMethodLabel(sale.paymentMethod)}
                  </span>
                </div>
                {sale.items.length > 0 && (
                  <p className="mt-1 text-caption text-ink-soft">
                    {sale.items.map((item, itemIndex) => (
                      <span key={`${sale.id}-${itemIndex}`}>
                        {itemIndex > 0 ? ' · ' : ''}
                        {item.quantity} × {item.name}
                      </span>
                    ))}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="text-body-strong tabular-nums text-ink">
                  {formatCents(sale.totalCents)}
                </span>
                <VoidButton saleId={sale.id} />
              </div>
            </Row>
          ))}
        </div>
      )}
    </Panel>
  );
}
