import { brandConfig } from '@basesales/backend/shared/brand-config';
import AppShell from '@/shared/ui/AppShell';
import Skeleton from '@/shared/ui/Skeleton';

const metrics = [
  { label: 96, value: 40 },
  { label: 104, value: 40 },
  { label: 56, value: 40 },
  { label: 80, value: 56 },
];

export default function Loading() {
  return (
    <AppShell active="dashboard" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-6">
        <span role="status" className="sr-only">Loading…</span>
        <header className="space-y-2">
          <Skeleton width={180} height={12} />
          <Skeleton width={300} height={34} />
          <Skeleton height={14} className="max-w-2xl" />
        </header>

        <section className="flex flex-wrap items-center gap-x-10 gap-y-3 border-y border-line py-4 sm:gap-x-16">
          {metrics.map((metric, index) => (
            <div key={index} className="flex items-center gap-2">
              <Skeleton width={metric.label} height={11} />
              <Skeleton width={metric.value} height={16} />
            </div>
          ))}
        </section>

        <nav aria-label="Main screens" className="flex flex-wrap gap-3">
          <Skeleton width={112} height={38} />
          <Skeleton width={148} height={38} />
          <Skeleton width={112} height={38} />
        </nav>
      </div>
    </AppShell>
  );
}
