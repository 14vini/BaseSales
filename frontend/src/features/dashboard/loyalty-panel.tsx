'use client';

import { useEffect, useState } from 'react';
import type { LoyaltyCustomerView } from '@basesales/backend';
import { getLoyalty } from '@/app/actions';
import Skeleton from '@/shared/ui/Skeleton';

export default function LoyaltyPanel() {
  const [customers, setCustomers] = useState<LoyaltyCustomerView[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getLoyalty(10)
      .then((result) => {
        if (!active) return;
        if (result.ok) setCustomers(result.data);
        else setFailed(true);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const labelClass =
    'text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft';

  return (
    <div className="mt-5 border-t border-line pt-4">
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className={labelClass}>Loyalty</h2>
        <span className="text-xs text-ink-soft">Top customers · reward every 10 stamps</span>
      </header>

      {loading ? (
        <ul className="divide-y divide-line" aria-label="Loading loyalty customers">
          {[0, 1, 2].map((row) => (
            <li key={row} className="py-2.5">
              <Skeleton variant="line" />
            </li>
          ))}
        </ul>
      ) : failed ? (
        <p className="py-2.5 text-xs text-ink-soft">Loyalty is unavailable right now.</p>
      ) : customers.length === 0 ? (
        <p className="py-2.5 text-xs text-ink-soft">No loyalty customers yet.</p>
      ) : (
        <ul className="divide-y divide-line text-[13px]">
          {customers.map((customer) => (
            <li
              key={customer.id}
              className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5"
            >
              <span className="min-w-0">
                <span className="font-medium text-ink">{customer.name}</span>
                <span className="text-ink-soft"> · {customer.phone}</span>
              </span>
              <span className="shrink-0 text-xs text-ink-soft tabular-nums">
                <span className="font-semibold text-ink">{customer.stamps}</span> / 10 stamps
                {customer.rewards > 0 && (
                  <>
                    {' · '}
                    <span className="font-semibold text-ink">{customer.rewards}</span> reward(s)
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
