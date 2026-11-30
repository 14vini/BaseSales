import { brandConfig } from '@basesales/backend/shared/brand-config';
import AppShell from '@/shared/ui/AppShell';
import Skeleton from '@/shared/ui/Skeleton';

export default function Loading() {
  return (
    <AppShell active="products" title={brandConfig.storeName}>
      <div className="mx-auto max-w-6xl space-y-4">
        <span role="status" className="sr-only">Loading…</span>
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <Skeleton width={168} height={10} />
            <Skeleton width={200} height={28} />
            <Skeleton width={256} height={12} />
          </div>
          <Skeleton width={112} height={36} />
        </header>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section
            aria-label="Catalog"
            className="min-w-0 rounded-card border border-line bg-surface shadow-soft"
          >
            <div className="space-y-1.5 border-b border-line px-4 py-2.5">
              <Skeleton width={104} height={14} />
              <Skeleton width={88} height={11} />
            </div>
            <ul>
              {Array.from({ length: 8 }, (_, index) => (
                <li
                  key={index}
                  className="min-h-14 border-b border-line px-4 py-3 last:border-b-0"
                >
                  <div className="flex items-center gap-2.5">
                    <Skeleton width={32} height={32} className="shrink-0" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <Skeleton width="55%" height={13} />
                      <Skeleton width="35%" height={11} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <aside className="h-fit rounded-card border border-line bg-surface shadow-soft">
            <div className="space-y-1.5 border-b border-line px-4 py-2.5">
              <Skeleton width={112} height={14} />
              <Skeleton width={160} height={11} />
            </div>
            <div className="space-y-2.5 p-4">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} height={36} />
              ))}
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
