import Link from 'next/link';
import { brandConfig } from '@basesales/backend';
import { getDeliveryQueue } from '@/app/actions';
import DeliveryBoard from '@/features/delivery/delivery-board';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

const labelClass = 'text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft';

export default async function DeliveryPage() {
  await requireSession();
  const result = await getDeliveryQueue();
  const orders = result.ok ? result.data : [];

  return (
    <AppShell active="delivery" title={brandConfig.storeName}>
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <p className={labelClass}>{brandConfig.storeName}</p>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">Delivery</h1>
            <p className="text-sm text-ink-soft">Today&apos;s orders, from pending to delivered.</p>
          </div>
          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft motion-reduce:transition-none"
          >
            Go to POS <span aria-hidden="true">→</span>
          </Link>
        </header>

        {!result.ok ? (
          <EmptyState title="Delivery queue could not be loaded" description={result.error} />
        ) : (
          <DeliveryBoard orders={orders} />
        )}
      </div>
    </AppShell>
  );
}
