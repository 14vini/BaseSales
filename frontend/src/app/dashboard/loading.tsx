import { brandConfig } from '@basesales/backend/shared/brand-config';
import AppShell from '@/shared/ui/AppShell';
import Skeleton from '@/shared/ui/Skeleton';

export default function Loading() {
  return (
    <AppShell active="dashboard" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-5">
        <span role="status" className="sr-only">Loading…</span>
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <Skeleton width={168} height={11} />
            <Skeleton width={224} height={32} />
            <Skeleton width={112} height={14} />
          </div>
          <Skeleton width={104} height={38} />
        </header>

        <section className="flex flex-wrap items-center gap-x-10 gap-y-3 border-y border-line py-4 sm:gap-x-16">
          <div className="flex items-center gap-2">
            <Skeleton width={64} height={11} />
            <Skeleton width={80} height={16} />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton width={48} height={11} />
            <Skeleton width={40} height={16} />
          </div>
        </section>

        <section className="rounded-tile border border-line bg-surface p-4 shadow-soft">
          <div className="grid gap-y-5 lg:grid-cols-2 lg:gap-x-8">
            <div className="min-w-0 lg:border-r lg:border-line lg:pr-8">
              <div className="mb-2">
                <Skeleton width={112} height={12} />
              </div>
              <ul className="divide-y divide-line">
                {Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className="py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <Skeleton width="45%" height={13} />
                      <Skeleton width={96} height={12} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0">
              <div className="mb-2">
                <Skeleton width={88} height={12} />
              </div>
              <ul className="divide-y divide-line">
                {Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className="py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <Skeleton width="55%" height={13} />
                      <Skeleton width={56} height={12} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <div className="mb-2">
              <Skeleton width={104} height={12} />
            </div>
            <ul className="divide-y divide-line">
              {Array.from({ length: 4 }, (_, index) => (
                <li key={index} className="py-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <Skeleton width={72} height={13} />
                    <Skeleton width={80} height={14} />
                  </div>
                  <div className="mt-1.5 space-y-1.5">
                    <Skeleton width={128} height={11} />
                    <Skeleton width="60%" height={11} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
