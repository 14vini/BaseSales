'use client';

import { useEffect, useState } from 'react';
import { getStockHistory } from '@/app/actions';
import Skeleton from '@/shared/ui/Skeleton';

type Movement = {
  id: string;
  productName: string;
  delta: number;
  reason: string;
  createdAt: string;
};

const rowGrid =
  'grid grid-cols-[4rem_minmax(0,1fr)_2.5rem] gap-x-2 sm:grid-cols-[4rem_minmax(0,1fr)_3rem_minmax(0,1fr)] sm:gap-x-3';

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function deltaLabel(delta: number) {
  return delta < 0 ? `−${Math.abs(delta)}` : `+${delta}`;
}

export default function StockHistory() {
  const [rows, setRows] = useState<Movement[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getStockHistory()
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setRows(result.data.slice(0, 8));
        } else {
          setError(result.error);
          setRows([]);
        }
      })
      .catch(() => {
        if (!active) return;
        setError('Could not load stock history.');
        setRows([]);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section aria-label="Stock history" className="min-w-0">
      <header className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
          Stock history
        </h2>
        <span className="text-[11px] text-ink-soft">Recent movements</span>
      </header>

      {error ? (
        <p role="status" className="py-3 text-[13px] text-ink-soft">
          {error}
        </p>
      ) : rows === null ? (
        <ul aria-hidden="true" className="space-y-2 py-2.5">
          {[0, 1, 2, 3].map((index) => (
            <li key={index} className={`${rowGrid} gap-y-1`}>
              <Skeleton width="3.25rem" />
              <Skeleton width="60%" />
              <Skeleton width="1.75rem" />
              <Skeleton className="col-span-3 sm:col-span-1" width="45%" />
            </li>
          ))}
        </ul>
      ) : rows.length === 0 ? (
        <p className="py-3 text-[13px] text-ink-soft">No stock movements yet.</p>
      ) : (
        <ul className="divide-y divide-line text-[13px]">
          {rows.map((movement) => (
            <li
              key={movement.id}
              className={`${rowGrid} items-baseline gap-y-0.5 py-2`}
            >
              <span className="truncate text-[11px] tabular-nums text-ink-soft">
                {timeLabel(movement.createdAt)}
              </span>
              <span className="min-w-0 truncate font-medium text-ink">
                {movement.productName}
              </span>
              <span className="text-right font-semibold tabular-nums text-ink">
                {deltaLabel(movement.delta)}
              </span>
              <span className="col-span-3 min-w-0 truncate text-[11px] text-ink-soft sm:col-span-1">
                {movement.reason}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
