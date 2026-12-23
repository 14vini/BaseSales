'use client';

import { useEffect, useState } from 'react';
import { getStockHistory } from '@/app/actions';
import EmptyState from '@/shared/ui/EmptyState';
import Panel from '@/shared/ui/Panel';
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

  const loading = rows === null;

  return (
    <Panel className="overflow-hidden p-0!">
      <header className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3">
        <h2 className="text-body-strong text-ink">Stock history</h2>
        <span
          role={loading ? 'status' : undefined}
          className="text-caption text-ink-soft"
        >
          {loading ? 'Loading stock movements' : 'Recent movements'}
        </span>
      </header>

      {error ? (
        <p className="px-4 py-3 text-caption text-danger">{error}</p>
      ) : loading ? (
        <ul aria-hidden="true">
          {[0, 1, 2, 3].map((index) => (
            <li
              key={index}
              className={`${rowGrid} items-baseline gap-y-1 border-b border-line px-4 py-2 last:border-b-0`}
            >
              <Skeleton width="2.5rem" height={11} />
              <Skeleton width="70%" height={13} />
              <Skeleton width="1.5rem" height={13} className="justify-self-end" />
              <Skeleton width="45%" height={11} className="col-span-3 sm:col-span-1" />
            </li>
          ))}
        </ul>
      ) : rows.length === 0 ? (
        <EmptyState description="No stock movements yet." className="px-4 py-3" />
      ) : (
        <ul className="text-caption">
          {rows.map((movement) => (
            <li
              key={movement.id}
              className={`${rowGrid} items-baseline gap-y-1 border-b border-line px-4 py-2 last:border-b-0`}
            >
              <span className="truncate text-micro tabular-nums text-ink-soft">
                {timeLabel(movement.createdAt)}
              </span>
              <span className="min-w-0 truncate font-semibold text-ink">
                {movement.productName}
              </span>
              <span className="text-right font-semibold tabular-nums text-ink">
                {deltaLabel(movement.delta)}
              </span>
              <span className="col-span-3 min-w-0 truncate text-micro text-ink-soft sm:col-span-1">
                {movement.reason}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
