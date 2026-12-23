'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { DeliveryOrderView, DeliveryStatusId } from '@basesales/backend';
import { brandConfig } from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { setDeliveryStatus } from '@/app/actions';
import Badge, { type BadgeTone } from '@/shared/ui/Badge';
import Button from '@/shared/ui/Button';
import EmptyState from '@/shared/ui/EmptyState';
import Panel from '@/shared/ui/Panel';
import Row from '@/shared/ui/Row';

const statusMeta: Record<DeliveryStatusId, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Pending', tone: 'warning' },
  PREPARING: { label: 'Preparing', tone: 'info' },
  READY: { label: 'Ready', tone: 'success' },
  DELIVERED: { label: 'Delivered', tone: 'neutral' },
};

const columns: DeliveryStatusId[] = ['PENDING', 'PREPARING', 'READY', 'DELIVERED'];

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

function OrderCard({
  order,
  status,
  busy,
  onAdvance,
}: {
  order: DeliveryOrderView;
  status: DeliveryStatusId;
  busy: boolean;
  onAdvance: (order: DeliveryOrderView, status: DeliveryStatusId) => void;
}) {
  const onward = nextStatus[status];
  const meta = statusMeta[status];

  return (
    <Panel className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-body-strong text-ink">
            {order.customerName?.trim() || 'Walk-in'}
          </p>
          <p className="text-caption tabular-nums text-ink-soft">{formatTime(order.createdAt)}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <Badge tone={meta.tone} dot>
            {meta.label}
          </Badge>
          <span className="text-body-strong tabular-nums text-ink">
            {formatCents(order.totalCents)}
          </span>
        </div>
      </div>

      <div className="-mx-4 mt-3 border-t border-line [&>div:last-child]:border-b-0">
        {order.items.map((item, index) => (
          <Row
            key={`${item.name}-${index}`}
            className="min-h-0! justify-between gap-3 py-2!"
          >
            <span className="min-w-0 truncate text-caption text-ink-soft">
              {item.quantity} × {item.name}
            </span>
            <span className="shrink-0 text-caption tabular-nums text-ink">
              {formatCents(item.unitPriceCents * item.quantity)}
            </span>
          </Row>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {onward && (
          <Button
            type="button"
            size="sm"
            variant="primary"
            onClick={() => onAdvance(order, onward)}
            disabled={busy}
            loading={busy}
            aria-label={`${actionLabel[status]} for ${order.customerName ?? 'order'} ${order.id}`}
          >
            {actionLabel[status]}
          </Button>
        )}
        {status !== 'PENDING' && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => onAdvance(order, 'PENDING')}
            disabled={busy}
            aria-label={`Reset ${order.customerName ?? 'order'} ${order.id} to pending`}
          >
            Reset
          </Button>
        )}
      </div>
    </Panel>
  );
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

  const grouped = columns.map((status) => ({
    status,
    ...statusMeta[status],
    orders: orders.filter((order) => statusOf(order) === status),
  }));
  const visibleColumns = grouped.filter((column) => column.orders.length > 0);

  return (
    <div className="space-y-4">
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className={`text-caption ${notice.tone === 'error' ? 'text-danger' : 'text-brand'}`}
        >
          {notice.text}
        </p>
      )}

      {orders.length === 0 ? (
        <Panel>
          <EmptyState
            title="No delivery orders"
            description="Delivery orders placed today will appear here as they come in."
          />
        </Panel>
      ) : (
        <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleColumns.map((column) => {
            const headingId = `delivery-column-${column.status.toLowerCase()}`;

            return (
              <section
                key={column.status}
                aria-labelledby={headingId}
                className="min-w-0 space-y-2"
              >
                <header className="flex items-center justify-between gap-2 px-1">
                  <h2 id={headingId} className="text-body-strong text-ink">
                    {column.label}
                  </h2>
                  <Badge tone={column.tone} className="tabular-nums">
                    {column.orders.length}
                  </Badge>
                </header>
                <div className="space-y-3">
                  {column.orders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      status={statusOf(order)}
                      busy={busyId === order.id}
                      onAdvance={(target, status) => void advance(target, status)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
