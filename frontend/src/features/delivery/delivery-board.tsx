'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { DeliveryOrderView, DeliveryStatusId } from '@basesales/backend';
import { brandConfig } from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { setDeliveryStatus } from '@/app/actions';
import EmptyState from '@/shared/ui/EmptyState';

const columns: { id: DeliveryStatusId; label: string }[] = [
  { id: 'PENDING', label: 'Pending' },
  { id: 'PREPARING', label: 'Preparing' },
  { id: 'READY', label: 'Ready' },
  { id: 'DELIVERED', label: 'Delivered' },
];

const nextStatus: Partial<Record<DeliveryStatusId, DeliveryStatusId>> = {
  PENDING: 'PREPARING',
  PREPARING: 'READY',
  READY: 'DELIVERED',
};

const actionLabel: Record<DeliveryStatusId, string> = {
  PENDING: 'Start preparing',
  PREPARING: 'Mark ready',
  READY: 'Mark delivered',
  DELIVERED: '',
};

function formatTime(iso: string) {
  return new Intl.DateTimeFormat(brandConfig.locale, { timeStyle: 'short' }).format(new Date(iso));
}

export default function DeliveryBoard({ orders }: { orders: DeliveryOrderView[] }) {
  const [overrides, setOverrides] = useState<Record<string, DeliveryStatusId>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const router = useRouter();

  const statusOf = (order: DeliveryOrderView) => overrides[order.id] ?? order.deliveryStatus;

  async function advance(order: DeliveryOrderView, status: DeliveryStatusId) {
    if (busyId) return;
    setBusyId(order.id);
    setNotice(null);
    try {
      const result = await setDeliveryStatus(order.id, status);
      if (result.ok) {
        setOverrides((current) => ({ ...current, [order.id]: result.data.deliveryStatus }));
        setNotice({
          tone: 'success',
          text: `${order.customerName ?? 'Order'} moved to ${result.data.deliveryStatus.toLowerCase()}.`,
        });
        router.refresh();
      } else {
        setNotice({ tone: 'error', text: result.error });
      }
    } catch {
      setNotice({ tone: 'error', text: 'Could not update the order. Please try again.' });
    }
    setBusyId(null);
  }

  return (
    <div className="space-y-3">
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className={`text-xs ${notice.tone === 'error' ? 'text-danger' : 'text-success'}`}
        >
          {notice.text}
        </p>
      )}
      <div className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {columns.map((column) => {
          const inColumn = orders.filter((order) => statusOf(order) === column.id);
          const headingId = `delivery-column-${column.id.toLowerCase()}`;

          return (
            <section
              key={column.id}
              aria-labelledby={headingId}
              className="min-w-0 rounded-tile border border-line bg-surface"
            >
              <header className="flex items-baseline justify-between gap-2 border-b border-line px-3 py-2.5">
                <h2 id={headingId} className="text-sm font-semibold text-ink">
                  {column.label}
                </h2>
                <span className="text-[11px] tabular-nums text-ink-soft">{inColumn.length}</span>
              </header>
              <div className="space-y-2 p-2">
                {inColumn.length === 0 ? (
                  <EmptyState
                    className="!rounded-field !px-3 !py-6 !text-xs"
                    title={`No ${column.label.toLowerCase()} orders`}
                  />
                ) : (
                  inColumn.map((order) => {
                    const status = statusOf(order);
                    const onward = nextStatus[status];
                    const busy = busyId === order.id;

                    return (
                      <article key={order.id} className="min-w-0 rounded-field border border-line p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">
                              {order.customerName?.trim() || 'Walk-in'}
                            </p>
                            <p className="text-[11px] tabular-nums text-ink-soft">
                              {formatTime(order.createdAt)}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                            {formatCents(order.totalCents)}
                          </span>
                        </div>
                        <ul className="mt-2 divide-y divide-line border-t border-line text-xs">
                          {order.items.map((item, index) => (
                            <li
                              key={`${item.name}-${index}`}
                              className="flex items-baseline justify-between gap-2 py-1.5"
                            >
                              <span className="min-w-0 truncate text-ink-soft">
                                {item.quantity} × {item.name}
                              </span>
                              <span className="shrink-0 tabular-nums text-ink">
                                {formatCents(item.unitPriceCents * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {onward && (
                            <button
                              type="button"
                              onClick={() => void advance(order, onward)}
                              disabled={busy}
                              aria-label={`${actionLabel[status]} for ${order.customerName ?? 'order'} ${order.id}`}
                              className="rounded-full bg-success px-3 py-1.5 text-xs font-semibold text-on-success transition-colors hover:bg-success/90 disabled:cursor-wait disabled:opacity-50 motion-reduce:transition-none"
                            >
                              {busy ? 'Updating…' : actionLabel[status]}
                            </button>
                          )}
                          {status !== 'PENDING' && (
                            <button
                              type="button"
                              onClick={() => void advance(order, 'PENDING')}
                              disabled={busy}
                              aria-label={`Reset ${order.customerName ?? 'order'} ${order.id} to pending`}
                              className="rounded-full border border-line px-3 py-1.5 text-xs text-ink-soft transition-colors hover:bg-surface-soft hover:text-ink disabled:cursor-wait disabled:opacity-50 motion-reduce:transition-none"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
