import Link from 'next/link';
import { brandConfig } from '@basesales/backend';
import { getDeliveryQueue } from '@/app/actions';
import DeliveryBoard from '@/features/delivery/delivery-board';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import Panel from '@/shared/ui/Panel';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

const posLinkClass =
  'inline-flex h-10 items-center gap-2 rounded-field border border-transparent px-4 text-body-strong text-ink-soft transition-colors duration-[var(--motion-hover)] hover:bg-surface-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transition-none';

export default async function DeliveryPage() {
  await requireSession();
  const result = await getDeliveryQueue();
  const orders = result.ok ? result.data : [];

  return (
    <AppShell active="delivery" title={brandConfig.storeName}>
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <h1 className="text-title text-ink sm:text-display">Delivery</h1>
            <p className="text-caption text-ink-soft">Today&apos;s orders, from pending to delivered.</p>
          </div>
          <Link href="/pos" className={posLinkClass}>
            Go to POS <span aria-hidden="true">→</span>
          </Link>
        </header>

        {!result.ok ? (
          <Panel>
            <EmptyState title="Delivery queue could not be loaded" description={result.error} />
          </Panel>
        ) : (
          <DeliveryBoard orders={orders} />
        )}
      </div>
    </AppShell>
  );
}
