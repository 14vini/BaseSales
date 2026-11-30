import type { CSSProperties } from 'react';
import { brandConfig } from '@basesales/backend/shared/brand-config';
import AppShell from '@/shared/ui/AppShell';
import Skeleton from '@/shared/ui/Skeleton';

const stagger = (index: number) => ({ '--stagger': index } as CSSProperties);

export default function Loading() {
  return (
    <AppShell active="dashboard" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-5">
        <span role="status" className="sr-only">Loading…</span>
        <header className="rise-in flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <Skeleton width={168} height={11} />
            <Skeleton width={224} height={30} />
            <Skeleton width={112} height={13} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Skeleton width={104} height={38} className="rounded-full" />
            <Skeleton width={88} height={38} className="rounded-full" />
          </div>
        </header>

        <section
          aria-label="Daily metrics"
          className="rise-in grid divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0"
        >
          <div className="space-y-2 py-4 sm:pr-8">
            <Skeleton width={64} height={11} />
            <Skeleton width={112} height={24} />
          </div>
          <div className="space-y-2 py-4 sm:pl-8">
            <Skeleton width={48} height={11} />
            <Skeleton width={56} height={24} />
          </div>
        </section>

        <section aria-label="Daily goal" className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <Skeleton width={72} height={11} />
            <Skeleton width={136} height={11} />
          </div>
          <Skeleton height={5} className="rounded-full" />
        </section>

        <section
          aria-label="Daily details"
          className="rounded-tile border border-line bg-surface p-4 shadow-soft sm:p-5"
        >
          <div className="grid gap-y-5 lg:grid-cols-2 lg:gap-x-8">
            <div className="min-w-0 space-y-2 lg:border-r lg:border-line lg:pr-8">
              <div className="flex items-center justify-between gap-3">
                <Skeleton width={112} height={12} />
                <Skeleton width={56} height={11} />
              </div>
              <ul className="divide-y divide-line">
                {Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className="py-2">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <Skeleton width="45%" height={12} />
                      <Skeleton width={96} height={11} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Skeleton width={88} height={12} />
                <Skeleton width={56} height={11} />
              </div>
              <ul className="divide-y divide-line">
                {Array.from({ length: 4 }, (_, index) => (
                  <li key={index} className="py-2">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <Skeleton width="55%" height={12} />
                      <Skeleton width={56} height={11} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <Skeleton width={104} height={12} />
              <Skeleton width={72} height={11} />
            </div>
            <ul className="divide-y divide-line">
              {Array.from({ length: 4 }, (_, index) => (
                <li key={index} className="row-in py-2" style={stagger(index)}>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <Skeleton width={72} height={12} />
                    <Skeleton width={80} height={13} />
                  </div>
                  <div className="mt-1.5 space-y-1">
                    <Skeleton width={128} height={10} />
                    <Skeleton width="60%" height={10} />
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
