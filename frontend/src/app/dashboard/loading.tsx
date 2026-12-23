import type { CSSProperties } from 'react';
import { brandConfig } from '@basesales/backend/shared/brand-config';
import AppShell from '@/shared/ui/AppShell';
import Panel from '@/shared/ui/Panel';
import Row from '@/shared/ui/Row';
import Skeleton from '@/shared/ui/Skeleton';

const stagger = (index: number) => ({ '--stagger': index } as CSSProperties);

export default function Loading() {
  return (
    <AppShell active="dashboard" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-6">
        <span role="status" className="sr-only">
          Loading…
        </span>

        <header className="rise-in flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
          <div className="min-w-0 space-y-1.5">
            <Skeleton width={140} height={11} />
            <Skeleton width={200} height={22} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton width={96} height={32} />
            <Skeleton width={88} height={32} />
          </div>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            <section
              aria-label="Daily metrics"
              className="rise-in grid grid-cols-1 sm:grid-cols-2"
            >
              <div className="space-y-2 border-b border-line pb-4 sm:border-b-0 sm:border-r sm:pr-6">
                <Skeleton width={56} height={11} />
                <Skeleton width={128} height={32} />
              </div>
              <div className="space-y-2 border-b border-line py-4 sm:border-b-0 sm:py-0 sm:pl-6">
                <Skeleton width={40} height={11} />
                <Skeleton width={48} height={32} />
              </div>
            </section>

            <section aria-label="Daily goal" className="rise-in space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <Skeleton width={72} height={20} />
                <Skeleton width={136} height={13} />
              </div>
              <Skeleton height={8} className="rounded-full" />
            </section>
          </div>

          <Panel aria-hidden="true">
            <div className="mb-3 flex items-center justify-between gap-3">
              <Skeleton width={80} height={11} />
              <Skeleton width={110} height={11} />
            </div>
            <div className="space-y-4">
              {[0, 1].map((column) => (
                <div
                  key={column}
                  className={
                    column === 1 ? 'space-y-2 border-t border-line pt-4' : 'space-y-2'
                  }
                >
                  <Skeleton width={64} height={11} />
                  <Skeleton height={40} />
                  <Skeleton height={32} />
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {[0, 1].map((panel) => (
            <Panel key={panel} aria-hidden="true">
              <div className="mb-2 flex items-center justify-between gap-3">
                <Skeleton width={96} height={11} />
                <Skeleton width={44} height={11} />
              </div>
              <div className="-mx-4 [&>div:last-child]:border-b-0">
                {Array.from({ length: 4 }, (_, index) => (
                  <Row key={index}>
                    <div className="flex w-full items-center justify-between gap-3">
                      <Skeleton width="45%" height={12} />
                      <Skeleton width={64} height={12} />
                    </div>
                  </Row>
                ))}
              </div>
            </Panel>
          ))}
        </div>

        <Panel aria-hidden="true">
          <div className="mb-2 flex items-center justify-between gap-3">
            <Skeleton width={96} height={11} />
            <Skeleton width={36} height={22} />
          </div>
          <div className="-mx-4 [&>div:last-child]:border-b-0">
            {Array.from({ length: 4 }, (_, index) => (
              <Row key={index} className="row-in" style={stagger(index)}>
                <div className="flex w-full items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <Skeleton width={72} height={12} />
                    <Skeleton width={160} height={10} />
                  </div>
                  <Skeleton width={80} height={12} />
                </div>
              </Row>
            ))}
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
