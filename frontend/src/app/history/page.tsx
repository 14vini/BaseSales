import { brandConfig } from '@basesales/backend';
import SalesHistory from '@/features/history/sales-history';
import RoleBadge from '@/features/settings/role-badge';
import AppShell from '@/shared/ui/AppShell';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  const session = await requireSession();

  return (
    <AppShell active="history" title={brandConfig.storeName}>
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
              {brandConfig.storeName}
            </p>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">Sales history</h1>
            <p className="text-sm text-ink-soft">
              Recent sales and printable receipts.
            </p>
          </div>
          <RoleBadge role={session.role} />
        </header>

        <SalesHistory />
      </div>
    </AppShell>
  );
}
