import Link from 'next/link';
import { brandConfig, prisma } from '@basesales/backend';
import OrderCart from '@/features/order/order-cart';
import type { OrderCategory } from '@/features/order/types';
import ThemeToggle from '@/features/theme/theme-toggle';

export const dynamic = 'force-dynamic';

export default async function OrderPage() {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      category: true,
      priceCents: true,
      stockQty: true,
      imageUrl: true,
    },
  });

  const categories: OrderCategory[] = brandConfig.categories
    .map((category) => ({
      id: category.id,
      label: category.label,
      products: products.filter((product) => product.category === category.id),
    }))
    .filter((category) => category.products.length > 0);

  return (
    <main className="app-canvas min-h-screen w-full font-ui text-ink">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <header className="glass-bar sticky top-3 z-30 mb-8 flex flex-wrap items-center gap-3 rounded-shell border border-white/60 bg-white/70 px-5 py-4 shadow-soft backdrop-blur-lg backdrop-saturate-150 dark:border-white/10 dark:bg-surface/70 sm:px-7">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="Home">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-field bg-ink text-sm font-bold text-white dark:bg-surface-soft dark:text-ink">
              {brandConfig.logoText.charAt(0)}
            </span>
            <span className="wordmark truncate text-lg text-ink">{brandConfig.storeName}</span>
          </Link>
          <span className="hidden rounded-full border border-line px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft sm:inline">
            Order ahead
          </span>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <div className="space-y-6">
          <header className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
              Fresh, made to order
            </p>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">Order ahead</h1>
            <p className="text-sm text-ink-soft">
              Choose your favourites, add your name, and send the order straight to the store.
            </p>
          </header>

          {categories.length === 0 ? (
            <p className="rounded-card border border-dashed border-line bg-surface-soft px-6 py-12 text-center text-sm text-ink-soft">
              No items available right now. Please check back soon.
            </p>
          ) : (
            <OrderCart
              categories={categories}
              whatsappNumber={brandConfig.whatsappNumber}
              storeName={brandConfig.storeName}
            />
          )}

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-ink-soft">
            <span>{brandConfig.tagline}</span>
            <Link href="/" className="underline underline-offset-4 transition-colors hover:text-ink">
              Staff sign in
            </Link>
          </footer>
        </div>
      </div>
    </main>
  );
}
