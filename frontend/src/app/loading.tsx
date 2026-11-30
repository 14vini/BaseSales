import type { CSSProperties } from 'react';
import { brandConfig } from '@basesales/backend/shared/brand-config';
import AppShell from '@/shared/ui/AppShell';
import Skeleton from '@/shared/ui/Skeleton';

const metrics = [
  { label: 96, value: 40 },
  { label: 104, value: 40 },
  { label: 56, value: 40 },
  { label: 80, value: 56 },
];

const stagger = (index: number) => ({ '--stagger': index } as CSSProperties);

export default function Loading() {
  return (
    <AppShell active="dashboard" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-5">
        <span role="status" className="sr-only">Loading…</span>
        <header className="rise-in space-y-2">
          <Skeleton width={112} height={11} />
          <Skeleton width={248} height={32} />
          <Skeleton height={14} className="max-w-xl" />
        </header>

        <section
          aria-label="Key metrics"
          className="rise-in grid grid-cols-2 divide-y divide-line rounded-tile border border-line bg-surface shadow-soft sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          style={stagger(1)}
        >
          {metrics.map((metric, index) => (
            <div key={index} className="space-y-2 px-4 py-3">
              <Skeleton width={metric.label} height={10} />
              <Skeleton width={metric.value} height={18} />
            </div>
          ))}
        </section>

        <nav aria-label="Main screens" className="flex flex-wrap gap-3">
          {[112, 148, 112].map((width, index) => (
            <span
              key={index}
              className="rise-in"
              style={stagger(index)}
            >
              <Skeleton width={width} height={38} className="rounded-full" />
            </span>
          ))}
        </nav>
      </div>
    </AppShell>
  );
}
