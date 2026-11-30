'use client';

import { useEffect, useState } from 'react';
import type { SaleReceiptView } from '@basesales/backend';
import {
  brandConfig,
  getPaymentMethodLabel,
} from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { getSaleReceipt } from '@/app/actions';
import Skeleton from '@/shared/ui/Skeleton';
import { dateTimeLabel, serviceLabel, shortId } from './labels';
import './receipt-print.css';

type ReceiptDetailProps = {
  saleId: string | null;
  onClose: () => void;
};

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink motion-reduce:transition-none"
    >
      Close
    </button>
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
        className="min-w-0 border-y border-line py-6 text-center text-xs text-ink-soft"
      >
        Select a sale to preview its receipt.
      </section>
    );
  }

  return (
    <section aria-label="Receipt detail" className="min-w-0">
      <div className="mb-2 flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
          Receipt preview
        </p>
        <CloseButton onClick={onClose} />
      </div>

      {loading && (
        <div aria-busy="true" className="space-y-2 border-y border-line py-4">
          <Skeleton variant="line" />
          <Skeleton variant="line" width="70%" />
          <Skeleton variant="line" width="85%" />
          <Skeleton variant="line" width="55%" />
        </div>
      )}

      {!loading && error && (
        <div className="border-y border-line py-4">
          <p role="alert" className="text-[13px] font-medium text-danger">
            {error}
          </p>
        </div>
      )}

      {!loading && !error && receipt && (
        <>
          <div className="history-receipt min-w-0 overflow-hidden rounded-tile border border-line bg-surface">
            <div className="history-receipt__bar h-1 bg-success" aria-hidden="true" />
            <div className="p-4 sm:p-5">
              <header className="history-receipt__head border-b border-line pb-3 text-center">
                <p className="wordmark text-base text-ink">{brandConfig.storeName}</p>
                <p className="mt-0.5 text-[11px] text-ink-soft">{brandConfig.tagline}</p>
              </header>

              <dl className="history-receipt__meta grid grid-cols-2 gap-x-3 gap-y-2 border-b border-line py-3 text-[11px]">
                <div className="min-w-0">
                  <dt className="text-ink-soft">Receipt</dt>
                  <dd className="truncate font-mono font-semibold text-ink">
                    #{shortId(receipt.id)}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-ink-soft">Date</dt>
                  <dd className="truncate text-ink">{dateTimeLabel(receipt.createdAt)}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-ink-soft">Service</dt>
                  <dd className="truncate text-ink">{serviceLabel(receipt.serviceType)}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-ink-soft">Payment</dt>
                  <dd className="truncate text-ink">
                    {getPaymentMethodLabel(receipt.paymentMethod)}
                  </dd>
                </div>
                {receipt.tableLabel && (
                  <div className="min-w-0">
                    <dt className="text-ink-soft">Table</dt>
                    <dd className="truncate text-ink">
                      {receipt.tableNumber ? `${receipt.tableNumber} · ` : ''}
                      {receipt.tableLabel}
                    </dd>
                  </div>
                )}
                {receipt.customerName && (
                  <div className="min-w-0">
                    <dt className="text-ink-soft">Customer</dt>
                    <dd className="truncate text-ink">{receipt.customerName}</dd>
                  </div>
                )}
                {receipt.deliveryStatus && (
                  <div className="col-span-2 min-w-0">
                    <dt className="text-ink-soft">Delivery</dt>
                    <dd className="truncate text-ink">
                      {receipt.deliveryStatus
                        .toLowerCase()
                        .replace('_', ' ')
                        .replace(/^./, (char) => char.toUpperCase())}
                    </dd>
                  </div>
                )}
              </dl>

              <ul className="history-receipt__items divide-y divide-line text-[13px]">
                {receipt.items.map((item, index) => (
                  <li
                    key={`${receipt.id}-${index}`}
                    className="flex items-baseline justify-between gap-3 py-1.5"
                  >
                    <span className="min-w-0 truncate">
                      {item.quantity} × {item.name}
                      <span className="block text-[10px] text-ink-soft">
                        {formatCents(item.unitPriceCents)} each
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums text-ink">
                      {formatCents(item.quantity * item.unitPriceCents)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="history-receipt__total mt-2 flex items-baseline justify-between border-t border-line pt-3 text-sm font-bold">
                <span className="text-ink">Total</span>
                <span className="tabular-nums text-success">
                  {formatCents(receipt.totalCents)}
                </span>
              </div>

              <p className="mt-4 text-center text-[10px] text-ink-soft">
                Thank you for your order.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="history-receipt__actions mt-3 inline-flex w-full items-center justify-center gap-2 rounded-field bg-success px-4 py-2.5 text-xs font-bold text-on-success transition-colors hover:bg-success/90 motion-reduce:transition-none"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-4 w-4 shrink-0">
              <path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M7 15h10v6H7z" strokeLinejoin="round" />
            </svg>
            Print receipt
          </button>
        </>
      )}
    </section>
  );
}
