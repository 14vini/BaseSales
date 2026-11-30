'use client';

import { useMemo, useState, useTransition } from 'react';
import {
  brandConfig,
  getCategoryLabel,
  getPaymentMethodLabel,
  type PaymentMethodId,
} from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { processCheckout } from '@/app/actions';

type PosProduct = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
};

type Receipt = { saleId: string; totalCents: number; itemCount: number };

export default function PosCart({ products }: { products: PosProduct[] }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(
    brandConfig.paymentMethods[0].id,
  );
  const [message, setMessage] = useState('');
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [isPending, startTransition] = useTransition();

  const byCategory = useMemo(() => {
    const groups = new Map<string, PosProduct[]>();
    for (const product of products) {
      const group = groups.get(product.category) ?? [];
      group.push(product);
      groups.set(product.category, group);
    }
    return [...groups.entries()];
  }, [products]);

  const cart = products
    .filter((product) => (quantities[product.id] ?? 0) > 0)
    .map((product) => ({ product, quantity: quantities[product.id] }));
  const totalCents = cart.reduce(
    (sum, line) => sum + line.product.priceCents * line.quantity,
    0,
  );

  function changeQuantity(id: string, delta: number, max: number) {
    setMessage('');
    setQuantities((current) => {
      const next = Math.min(max, Math.max(0, (current[id] ?? 0) + delta));
      return { ...current, [id]: next };
    });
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
        setReceipt(result.data);
        setQuantities({});
        setMessage('');
      } else {
        setMessage(result.error);
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section className="space-y-6">
        {byCategory.map(([category, items]) => (
          <div key={category} className="rounded-xl border bg-white p-5">
            <h2 className="mb-3 text-lg font-semibold">
              {getCategoryLabel(category)}
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {items.map((product) => {
                const quantity = quantities[product.id] ?? 0;
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{product.name}</p>
                      <p className="text-sm text-slate-500">
                        {formatCents(product.priceCents)} · {product.stockQty} in stock
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => changeQuantity(product.id, -1, product.stockQty)}
                        className="h-8 w-8 rounded border hover:bg-slate-100"
                        aria-label={`Remove one ${product.name}`}
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(product.id, 1, product.stockQty)}
                        disabled={quantity >= product.stockQty}
                        className="h-8 w-8 rounded border hover:bg-slate-100 disabled:opacity-40"
                        aria-label={`Add one ${product.name}`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <aside className="h-fit space-y-4 rounded-xl border bg-white p-5 lg:sticky lg:top-6">
        <h2 className="text-lg font-semibold">Current sale</h2>
        {cart.length === 0 ? (
          <p className="text-sm text-slate-500">Add products to start a sale.</p>
        ) : (
          <ul className="divide-y text-sm">
            {cart.map(({ product, quantity }) => (
              <li key={product.id} className="flex justify-between py-2">
                <span>
                  {quantity} × {product.name}
                </span>
                <span>{formatCents(product.priceCents * quantity)}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between border-t pt-3">
          <span className="font-medium">Total</span>
          <span className="text-xl font-semibold">{formatCents(totalCents)}</span>
        </div>

        <label className="block text-sm">
          Payment method
          <select
            value={paymentMethod}
            onChange={(event) => setPaymentMethod(event.target.value as PaymentMethodId)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
          >
            {brandConfig.paymentMethods.map((method) => (
              <option key={method.id} value={method.id}>
                {method.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={checkout}
          disabled={isPending || cart.length === 0}
          className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {isPending ? 'Processing…' : 'Charge ' + formatCents(totalCents)}
        </button>

        {message && <p className="text-sm text-red-600">{message}</p>}
        {receipt && (
          <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
            Sale <strong>{receipt.saleId}</strong> confirmed · {receipt.itemCount} item(s) ·{' '}
            {getPaymentMethodLabel(paymentMethod)} ·{' '}
            <strong>{formatCents(receipt.totalCents)}</strong>
          </div>
        )}
      </aside>
    </div>
  );
}
