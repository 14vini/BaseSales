import type { TableView } from '@basesales/backend';
import { formatCents } from '@basesales/backend/shared/money';

export default function TableChips({ tables }: { tables: TableView[] }) {
  return (
    <ul aria-label="Active tables" className="flex flex-wrap gap-2">
      {tables.map((table) => (
        <li
          key={table.id}
          aria-label={`Table ${table.number}, ${table.label}, ${table.salesCount} sale(s) today, ${formatCents(table.totalCents)}`}
          className="flex min-w-0 max-w-full items-center gap-2 rounded-full border border-line bg-surface px-3 py-2"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-success-soft text-[11px] font-bold text-success">
            T{table.number}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{table.label}</span>
            <span className="block truncate text-[11px] tabular-nums text-ink-soft">
              {table.salesCount} sale(s) · {formatCents(table.totalCents)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
