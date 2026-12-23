import { brandConfig } from '@basesales/backend/shared/brand-config';
import AppShell from '@/shared/ui/AppShell';
import Panel from '@/shared/ui/Panel';
import Row from '@/shared/ui/Row';
import Skeleton from '@/shared/ui/Skeleton';

const rowGrid = 'lg:grid-cols-[minmax(0,1fr)_6rem_6rem_7rem_5rem_14rem]';

const movementGrid =
  'grid grid-cols-[4rem_minmax(0,1fr)_2.5rem] gap-x-2 sm:grid-cols-[4rem_minmax(0,1fr)_3rem_minmax(0,1fr)] sm:gap-x-3';

export default function Loading() {
  return (
    <AppShell active="products" title={brandConfig.storeName}>
      <div className="mx-auto max-w-6xl space-y-6">
        <span role="status" className="sr-only">
          Loading products…
        </span>
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <Skeleton width={120} height={11} />
            <Skeleton width={180} height={28} />
            <Skeleton width={240} height={13} />
          </div>
          <Skeleton width={112} height={40} className="rounded-field" />
        </header>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-4">
            <Panel className="overflow-hidden p-0!">
              <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3">
                <Skeleton width={64} height={15} />
                <Skeleton width={72} height={13} />
              </div>

              <div
                className={`hidden items-center gap-3 border-b border-line px-4 py-2 lg:grid ${rowGrid}`}
              >
                {[56, 48, 36, 36, 36, 48].map((width, index) => (
                  <Skeleton key={index} width={width} height={11} />
                ))}
              </div>

              <ul>
                {Array.from({ length: 8 }, (_, index) => (
                  <li key={index}>
                    <Row className={`flex-wrap gap-3 lg:grid lg:items-center ${rowGrid}`}>
                      <div className="flex min-w-0 flex-1 items-center gap-3 lg:flex-none">
                        <Skeleton width={32} height={32} />
                        <div className="min-w-0 flex-1 space-y-1">
                          <Skeleton width="60%" height={13} />
                          <Skeleton width="35%" height={11} />
                        </div>
                      </div>
                      <Skeleton width={56} height={13} className="hidden lg:block" />
                      <Skeleton width={48} height={13} className="ml-auto lg:ml-0 lg:justify-self-end" />
                      <div className="flex basis-full flex-wrap items-center gap-3 lg:contents">
                        <Skeleton width={48} height={13} />
                        <Skeleton width={56} height={22} />
                        <div className="ml-auto flex items-center gap-2 lg:ml-0">
                          <Skeleton width={64} height={40} />
                          <Skeleton width={72} height={40} />
                          <Skeleton width={52} height={40} />
                        </div>
                      </div>
                    </Row>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel className="overflow-hidden p-0!">
              <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3">
                <Skeleton width={88} height={15} />
                <Skeleton width={96} height={13} />
              </div>
              <ul>
                {Array.from({ length: 4 }, (_, index) => (
                  <li
                    key={index}
                    className={`${movementGrid} items-baseline gap-y-1 border-b border-line px-4 py-2 last:border-b-0`}
                  >
                    <Skeleton width="2.5rem" height={11} />
                    <Skeleton width="70%" height={13} />
                    <Skeleton width="1.5rem" height={13} className="justify-self-end" />
                    <Skeleton width="45%" height={11} className="col-span-3 sm:col-span-1" />
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <aside>
            <Panel className="overflow-hidden p-0!">
              <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
                <div className="space-y-1">
                  <Skeleton width={80} height={15} />
                  <Skeleton width={140} height={13} />
                </div>
                <Skeleton width={56} height={22} />
              </div>
              <div className="space-y-3 p-4">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="space-y-1">
                    <Skeleton width={56} height={13} />
                    <Skeleton height={40} />
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <Skeleton height={40} className="flex-1" />
                  <Skeleton width={64} height={40} />
                </div>
              </div>
            </Panel>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
