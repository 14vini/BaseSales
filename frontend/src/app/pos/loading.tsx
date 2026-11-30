import type { CSSProperties } from 'react';
import AppShell from '@/shared/ui/AppShell';
import Skeleton from '@/shared/ui/Skeleton';

const pills = [72, 88, 88, 80, 72];
const quickAdd = [116, 96, 128];

const stagger = (index: number) => ({ '--stagger': index } as CSSProperties);

export default function Loading() {
  return (
    <AppShell
      active="pos"
      title="Point of Sale"
      search={<Skeleton height={40} />}
    >
      <span role="status" className="sr-only">Loading…</span>
      <div className="space-y-4 pb-24 xl:pb-0">
        <div role="group" aria-label="Quick add" className="rise-in flex flex-wrap items-center gap-2">
          <Skeleton width={68} height={11} />
          {quickAdd.map((width, index) => (
            <Skeleton key={index} width={width} height={32} className="rounded-full" />
          ))}
        </div>

        <nav aria-label="Categories" className="flex flex-wrap gap-2">
          {pills.map((width, index) => (
            <span key={index} className="rise-in" style={stagger(index)}>
              <Skeleton width={width} height={34} className="rounded-full" />
            </span>
          ))}
        </nav>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="Products" className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2 rounded-tile border border-line bg-surface px-3 py-2">
              <Skeleton width={40} height={11} />
              {[40, 52, 48].map((width, index) => (
                <Skeleton key={index} width={width} height={26} className="rounded-full" />
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, index) => (
                <div
                  key={index}
                  className="rise-in rounded-card border border-line bg-surface p-2 shadow-soft"
                  style={stagger(index % 4)}
                >
                  <Skeleton variant="tile" />
                  <div className="mt-2 space-y-1.5 border-t border-line pt-2">
                    <Skeleton width="70%" height={13} />
                    <Skeleton width="45%" height={11} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="sticky top-24 hidden self-start space-y-4 overflow-y-auto xl:block xl:max-h-[calc(100vh-7rem)]">
            <section
              aria-label="Payment method"
              className="rounded-card border border-line bg-surface p-4 shadow-soft"
            >
              <Skeleton width={124} height={15} />
              <div className="mt-3 grid grid-cols-2 gap-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} height={38} />
                ))}
              </div>
            </section>

            <section
              aria-label="Current sale"
              className="rounded-card border border-line bg-surface p-4 shadow-soft"
            >
              <div className="flex items-center justify-between gap-3">
                <Skeleton width={104} height={15} />
                <Skeleton width={44} height={11} />
              </div>
              <ul className="mt-3 divide-y divide-line">
                {Array.from({ length: 3 }, (_, index) => (
                  <li key={index} className="py-2">
                    <div className="flex items-center justify-between gap-3">
                      <Skeleton width="52%" height={12} />
                      <Skeleton width={40} height={12} />
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-3 space-y-2 border-t border-line pt-3">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton width={72} height={12} />
                  <Skeleton width={48} height={12} />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Skeleton width={56} height={12} />
                  <Skeleton width={48} height={12} />
                </div>
                <Skeleton height={42} />
              </div>
            </section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
