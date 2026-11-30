'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import {
  brandConfig,
  getCategoryLabel,
  getPaymentMethodLabel,
  type PaymentMethodId,
} from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { processCheckout } from '@/app/actions';
import AppShell from '@/shared/ui/AppShell';
import Button from '@/shared/ui/Button';
import CategoryTabs from '@/shared/ui/CategoryTabs';
import EmptyState from '@/shared/ui/EmptyState';
import OrderPanel from '@/shared/ui/OrderPanel';
import ProductCard from '@/shared/ui/ProductCard';
import SearchField from '@/shared/ui/SearchField';

type PosProduct = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
  imageUrl: string | null;
  lowStock: boolean;
};

type Receipt = {
  saleId: string;
  totalCents: number;
  itemCount: number;
  method: PaymentMethodId;
};

const categories = [
  { id: 'all', label: 'All' },
  ...brandConfig.categories.map((category) => ({
    id: category.id,
    label: category.label,
  })),
];

export default function PosCart({ products }: { products: PosProduct[] }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(
    brandConfig.paymentMethods[0].id,
  );
  const [message, setMessage] = useState('');
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!message && !receipt) return;
    const timeout = window.setTimeout(() => {
      setMessage('');
      setReceipt(null);
    }, 4000);
    return () => window.clearTimeout(timeout);
  }, [message, receipt]);

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const inCategory = activeCategory === 'all' || product.category === activeCategory;
      const matchesTerm =
        !term ||
        product.name.toLocaleLowerCase().includes(term) ||
        getCategoryLabel(product.category).toLocaleLowerCase().includes(term);
      return inCategory && matchesTerm;
    });
  }, [products, activeCategory, query]);

  const cart = products
    .filter((product) => (quantities[product.id] ?? 0) > 0)
    .map((product) => ({ product, quantity: quantities[product.id] }));
  const subtotalCents = cart.reduce(
    (sum, line) => sum + line.product.priceCents * line.quantity,
    0,
  );

  function changeQuantity(id: string, quantity: number, max: number) {
    setMessage('');
    setQuantities((current) => ({
      ...current,
      [id]: Math.min(max, Math.max(0, quantity)),
    }));
  }

  function addProduct(product: PosProduct) {
    if (product.stockQty <= 0) return;
    setMessage('');
    setQuantities((current) => ({
      ...current,
      [product.id]: Math.min(product.stockQty, (current[product.id] ?? 0) + 1),
    }));
  }

  function changeCartQuantity(id: string, quantity: number) {
    const product = products.find((item) => item.id === id);
    if (product) changeQuantity(id, quantity, product.stockQty);
  }

  function clearCart() {
    setQuantities({});
    setMessage('');
  }

  function checkout() {
    if (cart.length === 0) return;
    startTransition(async () => {
      const result = await processCheckout({
        items: cart.map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
        })),
        paymentMethod,
      });
      if (result.ok) {
        setReceipt({ ...result.data, method: paymentMethod });
        setQuantities({});
        setMessage('');
      } else {
        setMessage(result.error);
      }
    });
  }

  return (
    <AppShell
      active="pos"
      title="Point of Sale"
      search={
        <SearchField
          aria-label="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      }
    >
      <div className="space-y-5 pb-24 xl:pb-0">
        <CategoryTabs
          categories={categories}
          activeId={activeCategory}
          onChange={setActiveCategory}
        />

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="Products" className="min-w-0 scroll-mt-24">
            {visibleProducts.length === 0 ? (
              <EmptyState
                title="No products found"
                description="Try another category or search term."
              />
            ) : (
              <div key={activeCategory} className="category-enter grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priceLabel={formatCents(product.priceCents)}
                    imageUrl={product.imageUrl}
                    lowStock={product.lowStock}
                    outOfStock={product.stockQty <= 0}
                    onAdd={() => addProduct(product)}
                  />
                ))}
              </div>
            )}
          </section>

          <aside className="sticky top-24 self-start max-h-[calc(100vh-7rem)] space-y-4 overflow-y-auto">
            <section aria-label="Payment method" className="rounded-card border border-line bg-surface p-4 shadow-soft">
              <h2 className="text-sm font-semibold text-ink">Payment method</h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {brandConfig.paymentMethods.map((method) => {
                  const selected = method.id === paymentMethod;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setPaymentMethod(method.id);
                        setMessage('');
                      }}
                      className={`rounded-full border px-3 py-2.5 text-sm transition-colors ${
                        selected
                          ? 'border-ink bg-ink font-semibold text-white'
                          : 'border-line bg-surface text-ink hover:border-ink hover:bg-surface-soft'
                      }`}
                    >
                      {method.label}
                    </button>
                  );
                })}
              </div>
            </section>

            <OrderPanel
              title="Current sale"
              lines={cart.map(({ product, quantity }) => ({
                id: product.id,
                name: product.name,
                subtitle: `${getCategoryLabel(product.category)} · ${formatCents(product.priceCents)} each`,
                priceLabel: formatCents(product.priceCents * quantity),
                quantity,
                max: product.stockQty,
                imageUrl: product.imageUrl,
                category: product.category,
              }))}
              subtotalLabel={formatCents(subtotalCents)}
              taxLabel={formatCents(0)}
              totalLabel={formatCents(subtotalCents)}
              onClear={clearCart}
              onChangeQty={changeCartQuantity}
              primaryLabel={isPending ? 'Processing…' : 'Finalizar Venda'}
              onPrimary={checkout}
              disabled={isPending || cart.length === 0}
            >
              <div className="mt-1.5 flex items-center justify-between gap-3">
                <span className="text-ink-soft">Discount</span>
                <span className="text-ink">{formatCents(0)}</span>
              </div>
            </OrderPanel>
          </aside>
        </div>
      </div>

      <div className="fixed bottom-0 left-36 right-0 z-30 border-t border-line bg-surface/95 px-4 py-3 shadow-soft backdrop-blur-sm sm:left-44 xl:hidden">
        <div className="mx-auto flex max-w-[1600px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold leading-tight text-ink">{formatCents(subtotalCents)}</p>
            <p className="truncate text-xs text-ink-soft">
              {getPaymentMethodLabel(paymentMethod)} · {cart.length} item(s)
            </p>
          </div>
          <Button
            onClick={checkout}
            disabled={isPending || cart.length === 0}
            size="sm"
            className="rounded-full! px-5"
          >
            {isPending ? 'Processing…' : 'Finalizar Venda'}
          </Button>
        </div>
      </div>

      {(message || receipt) && (
        <div
          role={message ? 'alert' : 'status'}
          className={`fixed bottom-24 right-5 z-40 max-w-sm rounded-card border px-4 py-3 text-sm shadow-soft xl:bottom-5 ${
            message
              ? 'border-stock bg-surface text-stock'
              : 'border-line bg-surface text-ink'
          }`}
        >
          {message ? (
            <p className="font-semibold">{message}</p>
          ) : (
            <>
              <p className="font-semibold">Sale {receipt?.saleId} confirmed</p>
              <p className="mt-0.5 text-ink-soft">
                {receipt?.itemCount} item(s) · {getPaymentMethodLabel(receipt?.method ?? paymentMethod)} ·{' '}
                <span className="font-semibold text-ink">
                  {formatCents(receipt?.totalCents ?? 0)}
                </span>
              </p>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
}
