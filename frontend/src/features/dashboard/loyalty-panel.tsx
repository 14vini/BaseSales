'use client';

import { useEffect, useState } from 'react';
import type { LoyaltyCustomerView } from '@basesales/backend';
import { getLoyalty } from '@/app/actions';
import Badge from '@/shared/ui/Badge';
import EmptyState from '@/shared/ui/EmptyState';
import Panel from '@/shared/ui/Panel';
import Row from '@/shared/ui/Row';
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

  return (
    <Panel>
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-micro text-ink-soft">Loyalty</h2>
        <span className="text-caption text-ink-soft">
          Top customers · reward every 10 stamps
        </span>
      </header>

      {loading ? (
        <div className="-mx-4 [&>div:last-child]:border-b-0" role="status">
          <span className="sr-only">Loading loyalty customers…</span>
          {[0, 1, 2].map((row) => (
            <Row key={row}>
              <Skeleton variant="line" width="60%" />
            </Row>
          ))}
        </div>
      ) : failed ? (
        <EmptyState title="Loyalty is unavailable right now." />
      ) : customers.length === 0 ? (
        <EmptyState title="No loyalty customers yet." />
      ) : (
        <div className="-mx-4 [&>div:last-child]:border-b-0">
          {customers.map((customer) => (
            <Row key={customer.id} className="justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate text-body-strong text-ink">
                  {customer.name}
                </span>
                <span className="text-caption text-ink-soft">{customer.phone}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-caption tabular-nums text-ink-soft">
                <span>{customer.stamps} / 10 stamps</span>
                {customer.rewards > 0 && (
                  <Badge tone="brand">
                    {customer.rewards} reward{customer.rewards === 1 ? '' : 's'}
                  </Badge>
                )}
              </span>
            </Row>
          ))}
        </div>
      )}
    </Panel>
  );
}
