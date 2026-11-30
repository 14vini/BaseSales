'use client';

import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { formatCents } from '@basesales/backend/shared/money';
import Button from '@/shared/ui/Button';
import QtyStepper from '@/shared/ui/QtyStepper';
import type { OrderCategory, OrderProduct } from './types';

type OrderCartProps = {
  categories: OrderCategory[];
  whatsappNumber: string;
  storeName: string;
};

type CartLine = {
  product: OrderProduct;
  quantity: number;
};

function initialFor(category: string) {
  return category.trim().charAt(0).toUpperCase() || 'B';
}

function ProductTile({
  product,
  quantity,
  onAdd,
}: {
  product: OrderProduct;
  quantity: number;
  onAdd: (product: OrderProduct) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const soldOut = product.stockQty <= 0;
  const capped = quantity >= product.stockQty;

  return (
    <button
      type="button"
      onClick={() => onAdd(product)}
      disabled={soldOut || capped}
      aria-label={`Add ${product.name}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-card active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transform-none"
    >
      <div className="tile-gradient grid h-24 place-items-center rounded-t-tile">
        {product.imageUrl && !imageFailed ? (
          <img
            src={product.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="text-3xl leading-none text-ink/70"
            style={{ fontFamily: 'var(--font-elegant), ui-serif, serif' }}
          >
            {initialFor(product.category)}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 p-3">
        <span className="line-clamp-2 text-sm font-semibold text-ink">{product.name}</span>
        <span className="text-sm font-bold text-ink">{formatCents(product.priceCents)}</span>
        <span className="text-[11px] capitalize text-ink-soft">
          {soldOut ? 'Sold out' : quantity > 0 ? `${quantity} in order` : '\u00a0'}
        </span>
      </div>
    </button>
  );
}

export default function OrderCart({ categories, whatsappNumber, storeName }: OrderCartProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [notice, setNotice] = useState('');

  const products = useMemo(
    () => categories.flatMap((category) => category.products),
    [categories],
  );
  const phone = whatsappNumber.replace(/\D/g, '');

  const lines = useMemo<CartLine[]>(
    () =>
      products
        .filter((product) => (quantities[product.id] ?? 0) > 0)
        .map((product) => ({ product, quantity: quantities[product.id] })),
    [products, quantities],
  );
  const itemCount = lines.reduce((count, line) => count + line.quantity, 0);
  const totalCents = lines.reduce(
    (sum, line) => sum + line.product.priceCents * line.quantity,
    0,
  );

  function addProduct(product: OrderProduct) {
    if (product.stockQty <= 0) return;
    setNotice('');
    setQuantities((current) => ({
      ...current,
      [product.id]: Math.min(product.stockQty, (current[product.id] ?? 0) + 1),
    }));
  }

  function changeQuantity(id: string, quantity: number) {
    const product = products.find((item) => item.id === id);
    const max = product?.stockQty ?? 0;
    setNotice('');
    setQuantities((current) => ({ ...current, [id]: Math.min(max, Math.max(0, quantity)) }));
  }

  function clearOrder() {
    setQuantities({});
    setNotice('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!phone) {
      setNotice("We can't send this yet — please ask the store to set up WhatsApp ordering.");
      return;
    }
    if (lines.length === 0 || !customerName.trim()) return;

    const message = [
      `Olá! Quero fazer um pedido na ${storeName}.`,
      `Nome: ${customerName.trim()}`,
      '',
      ...lines.map(
        (line) =>
          `${line.quantity}x ${line.product.name} — ${formatCents(line.product.priceCents * line.quantity)}`,
      ),
      '',
      `Total: ${formatCents(totalCents)}`,
    ].join('\n');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setNotice('Your order is ready in WhatsApp. Check the new tab to send it.');
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-8">
        {categories.map((category) => (
          <section key={category.id} aria-labelledby={`order-category-${category.id}`} className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
              <h2 id={`order-category-${category.id}`} className="text-base font-semibold text-ink">
                {category.label}
              </h2>
              <span className="text-xs text-ink-soft">{category.products.length} items</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {category.products.map((product) => (
                <ProductTile
                  key={product.id}
                  product={product}
                  quantity={quantities[product.id] ?? 0}
                  onAdd={addProduct}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
        <section className="rounded-card border border-line bg-surface p-4 shadow-soft">
          <header className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-ink">Your order</h2>
            <button
              type="button"
              onClick={clearOrder}
              className="text-xs text-ink-soft transition-colors hover:text-ink"
            >
              Clear
            </button>
          </header>

          {lines.length === 0 ? (
            <p className="mt-3 rounded-tile border border-dashed border-line bg-surface-soft px-4 py-6 text-center text-xs text-ink-soft">
              Tap a product to add it to your order.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {lines.map(({ product, quantity }) => (
                <li key={product.id} className="flex flex-wrap items-center gap-2 py-2 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{product.name}</p>
                    <p className="text-xs text-ink-soft">{formatCents(product.priceCents)} each</p>
                  </div>
                  <QtyStepper
                    value={quantity}
                    max={product.stockQty}
                    label={product.name}
                    onChange={(next) => changeQuantity(product.id, next)}
                  />
                  <span className="w-full text-right text-sm font-bold text-ink sm:w-20">
                    {formatCents(product.priceCents * quantity)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 rounded-tile border border-line bg-surface-soft p-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-ink-soft">Items</span>
              <span className="font-semibold text-ink">{itemCount}</span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-2">
              <span className="font-semibold text-ink">Total</span>
              <span className="text-lg font-bold text-ink">{formatCents(totalCents)}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-2">
            <label htmlFor="order-customer-name" className="block text-xs font-semibold text-ink">
              Your name
            </label>
            <input
              id="order-customer-name"
              name="customerName"
              type="text"
              required
              autoComplete="name"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="e.g. Ana"
              className="w-full rounded-field border border-line bg-surface-soft px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft focus:border-ink"
            />
            <Button type="submit" className="w-full rounded-full!" disabled={lines.length === 0}>
              Send order on WhatsApp
            </Button>
          </form>

          {!phone && (
            <p role="status" className="mt-3 rounded-tile border border-line bg-surface-soft p-3 text-xs text-ink-soft">
              Online ordering is not available yet. Please ask the store to configure its WhatsApp number.
            </p>
          )}
          {notice && (
            <p role="status" className="mt-3 rounded-tile border border-line bg-surface-soft p-3 text-xs text-ink">
              {notice}
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
