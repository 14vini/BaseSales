'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { SaleReceiptView } from '@basesales/backend';
import {
  brandConfig,
  getPaymentMethodLabel,
} from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { getSaleReceipt } from '@/app/actions';
import Badge from '@/shared/ui/Badge';
import Button from '@/shared/ui/Button';
import Row from '@/shared/ui/Row';
import Skeleton from '@/shared/ui/Skeleton';
import { dateTimeLabel, serviceLabel, shortId } from './labels';
import './receipt-print.css';

type ReceiptDetailProps = {
  saleId: string | null;
  onClose: () => void;
};

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Row className="min-h-0! justify-between gap-3 border-b-0! px-0! py-1!">
      <dt className="shrink-0 text-caption text-ink-soft">{label}</dt>
      <dd className="history-receipt__meta-value min-w-0 truncate text-right text-body text-ink">
        {children}
      </dd>
    </Row>
  );
}

export default function ReceiptDetail({ saleId, onClose }: ReceiptDetailProps) {
  const [receipt, setReceipt] = useState<SaleReceiptView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      setReceipt(null);
      setError('');

      if (!saleId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      void (async () => {
        try {
          const result = await getSaleReceipt(saleId);
          if (!active) return;
          if (result.ok) setReceipt(result.data);
          else setError(result.error);
        } catch {
          if (active) setError('Could not load receipt.');
        } finally {
          if (active) setLoading(false);
        }
      })();
    });

    return () => {
      active = false;
    };
  }, [saleId]);

  if (!saleId) {
    return (
      <section
        aria-label="Receipt detail"
        className="min-w-0 rounded-panel border border-line bg-surface px-4 py-6 text-center text-caption text-ink-soft"
      >
        Select a sale to preview its receipt.
      </section>
    );
  }

  const deliveryLabel = receipt?.deliveryStatus
    ? receipt.deliveryStatus
        .toLowerCase()
        .replace('_', ' ')
        .replace(/^./, (char) => char.toUpperCase())
    : '';

  return (
    <section aria-label="Receipt detail" className="min-w-0">
      <div className="mb-2 flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="text-caption text-ink-soft">Receipt preview</p>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>

      {loading && (
        <div
          aria-busy="true"
          className="space-y-2 rounded-panel border border-line bg-surface p-4 shadow-1"
        >
          <Skeleton variant="line" width="40%" />
          <Skeleton variant="line" width="70%" />
          <Skeleton variant="line" width="85%" />
          <Skeleton variant="line" width="55%" />
        </div>
      )}

      {!loading && error && (
        <div className="rounded-panel border border-line bg-surface p-4 shadow-1">
          <p role="alert" className="text-caption font-semibold text-danger">
            {error}
          </p>
        </div>
      )}

      {!loading && !error && receipt && (
        <>
          <div className="history-receipt min-w-0 overflow-hidden rounded-panel border border-line bg-surface shadow-1">
            <div className="p-4 sm:p-5">
              <header className="history-receipt__head border-b border-line pb-3 text-center">
                <p className="wordmark text-body-strong text-ink">
                  {brandConfig.storeName}
                </p>
                <p className="mt-0.5 text-caption text-ink-soft">{brandConfig.tagline}</p>
              </header>

              <dl className="history-receipt__meta border-b border-line py-2">
                <MetaRow label="Receipt">
                  <span className="font-mono font-semibold">#{shortId(receipt.id)}</span>
                </MetaRow>
                <MetaRow label="Date">{dateTimeLabel(receipt.createdAt)}</MetaRow>
                <MetaRow label="Service">{serviceLabel(receipt.serviceType)}</MetaRow>
                <MetaRow label="Payment">
                  {getPaymentMethodLabel(receipt.paymentMethod)}
                </MetaRow>
                {receipt.tableLabel && (
                  <MetaRow label="Table">
                    {receipt.tableNumber ? `${receipt.tableNumber} · ` : ''}
                    {receipt.tableLabel}
                  </MetaRow>
                )}
                {receipt.customerName && (
                  <MetaRow label="Customer">{receipt.customerName}</MetaRow>
                )}
                {receipt.deliveryStatus && (
                  <MetaRow label="Delivery">
                    <Badge tone="info">{deliveryLabel}</Badge>
                  </MetaRow>
                )}
              </dl>

              <ul className="history-receipt__items divide-y divide-line">
                {receipt.items.map((item, index) => (
                  <li
                    key={`${receipt.id}-${index}`}
                    className="flex items-baseline justify-between gap-3 py-2 text-body"
                  >
                    <span className="min-w-0">
                      <span className="history-receipt__item-name block truncate text-ink">
                        {item.quantity} × {item.name}
                      </span>
                      <span className="block text-caption text-ink-soft">
                        {formatCents(item.unitPriceCents)} each
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums text-ink">
                      {formatCents(item.quantity * item.unitPriceCents)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="history-receipt__total mt-2 flex items-baseline justify-between border-t border-line pt-3">
                <span className="text-body-strong text-ink">Total</span>
                <span className="text-body-strong tabular-nums text-brand-ink">
                  {formatCents(receipt.totalCents)}
                </span>
              </div>

              <p className="mt-4 text-center text-caption text-ink-soft">
                Thank you for your order.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            className="history-receipt__actions mt-3 w-full"
            onClick={() => window.print()}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
            >
              <path
                d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M7 15h10v6H7z" strokeLinejoin="round" />
            </svg>
            Print receipt
          </Button>
        </>
      )}
    </section>
  );
}
