import AppShell from '@/shared/ui/AppShell';
import Skeleton from '@/shared/ui/Skeleton';

const pills = [72, 88, 88, 80, 72];

export default function Loading() {
  return (
    <AppShell
      active="pos"
      title="Point of Sale"
      search={<Skeleton height={40} />}
    >
      <span role="status" className="sr-only">Loading…</span>
      <div className="space-y-5 pb-24 xl:pb-0">
        <div className="flex flex-wrap items-center gap-2">
          {pills.map((width, index) => (
            <Skeleton key={index} width={width} height={38} />
          ))}
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="Products" className="min-w-0">
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, index) => (
                <div
                  key={index}
                  className="rounded-card border border-line bg-surface p-1.5 shadow-soft"
                >
                  <Skeleton variant="tile" />
                  <div className="mt-1.5 space-y-1.5">
                    <Skeleton width="70%" height={14} />
                    <Skeleton width="45%" height={11} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-4">
            <section
              aria-label="Payment method"
              className="rounded-card border border-line bg-surface p-4 shadow-soft"
            >
              <Skeleton width={124} height={16} />
              <div className="mt-3 grid grid-cols-2 gap-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} height={40} />
                ))}
              </div>
            </section>

            <section
              aria-label="Current sale"
              className="rounded-card border border-line bg-surface p-4 shadow-soft"
            >
              <Skeleton width={104} height={16} />
              <div className="mt-3 space-y-2.5">
                <Skeleton variant="row" />
                <Skeleton variant="row" />
              </div>
              <div className="mt-4 space-y-2 border-t border-line pt-3">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton width={72} height={12} />
                  <Skeleton width={48} height={12} />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Skeleton width={56} height={12} />
                  <Skeleton width={48} height={12} />
                </div>
                <Skeleton variant="line" height={44} />
              </div>
            </section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
