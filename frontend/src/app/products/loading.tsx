import type { CSSProperties } from 'react';
import { brandConfig } from '@basesales/backend/shared/brand-config';
import AppShell from '@/shared/ui/AppShell';
import Skeleton from '@/shared/ui/Skeleton';

const rowGrid = 'lg:grid-cols-[minmax(0,1fr)_4rem_5rem_6rem_5rem_13rem]';

const stagger = (index: number) => ({ '--stagger': index } as CSSProperties);

export default function Loading() {
  return (
    <AppShell active="products" title={brandConfig.storeName}>
      <div className="mx-auto max-w-6xl space-y-5">
        <span role="status" className="sr-only">Loading…</span>
        <header className="rise-in flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <Skeleton width={168} height={10} />
            <Skeleton width={200} height={28} />
            <Skeleton width={256} height={12} />
          </div>
          <Skeleton width={112} height={36} className="rounded-full" />
        </header>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section
            aria-label="Catalog"
            className="min-w-0 rounded-card border border-line bg-surface shadow-soft"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
              <div className="space-y-1">
                <Skeleton width={72} height={14} />
                <Skeleton width={96} height={10} />
              </div>
            </div>

            <div
              className={`sticky top-0 z-10 hidden grid-cols-[minmax(0,1fr)_4rem_5rem_6rem_5rem_13rem] items-center gap-3 border-b border-line bg-surface-soft px-4 py-2 ${rowGrid} lg:grid`}
            >
              {[64, 40, 32, 32, 36, 40].map((width, index) => (
                <Skeleton key={index} width={width} height={9} />
              ))}
            </div>

            <ul>
              {Array.from({ length: 10 }, (_, index) => (
                <li
                  key={index}
                  className={`row-in grid min-h-12 items-center gap-3 border-b border-line px-4 py-2 last:border-b-0 ${rowGrid} lg:grid`}
                  style={stagger(index % 6)}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Skeleton width={32} height={32} className="shrink-0" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <Skeleton width="55%" height={12} />
                      <Skeleton width="35%" height={10} />
                    </div>
                  </div>
                  <Skeleton width={40} height={11} className="hidden lg:block" />
                  <Skeleton width={44} height={11} className="hidden lg:block" />
                  <Skeleton width={36} height={11} className="hidden lg:block" />
                  <Skeleton width={40} height={11} className="hidden lg:block" />
                  <Skeleton width={56} height={24} className="hidden lg:block" />
                </li>
              ))}
            </ul>
          </section>

          <aside className="h-fit rounded-card border border-line bg-surface xl:sticky xl:top-5">
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
              <div className="space-y-1">
                <Skeleton width={88} height={14} />
                <Skeleton width={144} height={10} />
              </div>
            </div>
            <div className="space-y-2.5 p-4">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} height={34} />
              ))}
            </div>

            <section aria-label="Stock history" className="border-t border-line p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <Skeleton width={112} height={11} />
                <Skeleton width={72} height={10} />
              </div>
              <ul className="divide-y divide-line">
                {Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className="flex items-center justify-between gap-3 py-2">
                    <div className="min-w-0 flex-1 space-y-1">
                      <Skeleton width="70%" height={11} />
                      <Skeleton width="40%" height={9} />
                    </div>
                    <Skeleton width={32} height={11} className="shrink-0" />
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
