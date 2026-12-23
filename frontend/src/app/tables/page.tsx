import Link from 'next/link';
import { brandConfig } from '@basesales/backend';
import { getTables } from '@/app/actions';
import CreateTableForm from '@/features/tables/create-table-form';
import TableChips from '@/features/tables/table-chips';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import Panel from '@/shared/ui/Panel';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

const posLinkClass =
  'inline-flex h-10 items-center gap-2 rounded-field border border-transparent px-4 text-body-strong text-ink-soft transition-colors duration-[var(--motion-hover)] hover:bg-surface-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transition-none';

const textLinkClass =
  'inline-flex items-center gap-1 text-body-strong text-brand transition-colors duration-[var(--motion-hover)] hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transition-none';

export default async function TablesPage() {
  const session = await requireSession();
  const canCreate = session.role === 'ADMIN';
  const result = await getTables();
  const tables = result.ok ? result.data : [];

  return (
    <AppShell active="tables" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <h1 className="text-title text-ink sm:text-display">Tables</h1>
            <p className="text-caption text-ink-soft">Today&apos;s service by table.</p>
          </div>
          <Link href="/pos" className={posLinkClass}>
            Go to POS <span aria-hidden="true">→</span>
          </Link>
        </header>

        <section id="add-table" aria-labelledby="add-table-heading" className="space-y-2">
          <h2 id="add-table-heading" className="text-body-strong text-ink">
            Add a table
          </h2>
          <CreateTableForm canCreate={canCreate} />
        </section>

        <section aria-labelledby="active-tables-heading" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="active-tables-heading" className="text-title text-ink">
              Active tables
            </h2>
            {result.ok ? (
              <span className="text-caption tabular-nums text-ink-soft">{tables.length} active</span>
            ) : null}
          </div>

          {!result.ok ? (
            <Panel>
              <EmptyState title="Tables could not be loaded" description={result.error} />
            </Panel>
          ) : tables.length === 0 ? (
            <Panel>
              <EmptyState
                title="No tables yet"
                description="Add a table to track dine-in sales and service totals."
                action={
                  canCreate ? (
                    <a href="#add-table" className={textLinkClass}>
                      Add your first table <span aria-hidden="true">→</span>
                    </a>
                  ) : (
                    <Link href="/pos" className={textLinkClass}>
                      Go to POS <span aria-hidden="true">→</span>
                    </Link>
                  )
                }
              />
            </Panel>
          ) : (
            <TableChips tables={tables} />
          )}
        </section>
      </div>
    </AppShell>
  );
}
