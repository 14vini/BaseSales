import Link from 'next/link';
import { brandConfig } from '@basesales/backend';
import { getTables } from '@/app/actions';
import CreateTableForm from '@/features/tables/create-table-form';
import TableChips from '@/features/tables/table-chips';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

const labelClass = 'text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft';

export default async function TablesPage() {
  const session = await requireSession();
  const result = await getTables();
  const tables = result.ok ? result.data : [];

  return (
    <AppShell active="tables" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <p className={labelClass}>{brandConfig.storeName}</p>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">Tables</h1>
            <p className="text-sm text-ink-soft">Today&apos;s service by table.</p>
          </div>
          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft motion-reduce:transition-none"
          >
            Go to POS <span aria-hidden="true">→</span>
          </Link>
        </header>

        <section aria-label="Add a table" className="space-y-2">
          <h2 className={labelClass}>Add a table</h2>
          <CreateTableForm canCreate={session.role === 'ADMIN'} />
        </section>

        <section aria-label="Table overview" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className={labelClass}>Active tables</h2>
            <span className="text-[11px] tabular-nums text-ink-soft">{tables.length} active</span>
          </div>
          {!result.ok ? (
            <EmptyState title="Tables could not be loaded" description={result.error} />
          ) : tables.length === 0 ? (
            <EmptyState
              title="No tables yet"
              description="Add a table to track dine-in sales and service totals."
            />
          ) : (
            <TableChips tables={tables} />
          )}
        </section>
      </div>
    </AppShell>
  );
}
