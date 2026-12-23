import type { TableView } from '@basesales/backend';
import { formatCents } from '@basesales/backend/shared/money';
import Badge from '@/shared/ui/Badge';
import Panel from '@/shared/ui/Panel';
import Row from '@/shared/ui/Row';

export default function TableChips({ tables }: { tables: TableView[] }) {
  return (
    <Panel>
      <div role="list" aria-label="Active tables" className="-mx-4 [&>div:last-child]:border-b-0">
        {tables.map((table) => (
          <Row
            key={table.id}
            role="listitem"
            className="justify-between gap-3"
            aria-label={`Table ${table.number}, ${table.label}, ${table.salesCount} sale(s) today, ${formatCents(table.totalCents)}`}
          >
            <span className="flex min-w-0 items-center gap-3">
              <Badge tone="neutral" className="shrink-0 tabular-nums">
                T{table.number}
              </Badge>
              <span className="min-w-0">
                <span className="block truncate text-body-strong text-ink">{table.label}</span>
                <span className="block truncate text-caption text-ink-soft">
                  {table.salesCount} {table.salesCount === 1 ? 'sale' : 'sales'}
                </span>
              </span>
            </span>
            <span className="shrink-0 text-body-strong tabular-nums text-ink">
              {formatCents(table.totalCents)}
            </span>
          </Row>
        ))}
      </div>
    </Panel>
  );
}
