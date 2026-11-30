'use client';

import { useState, useTransition, type FormEvent } from 'react';
import {
  brandConfig,
  getCategoryLabel,
} from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { createProduct, restockProduct, updateProduct } from '@/app/actions';

type ProductRow = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
  minStockAlert: number;
  active: boolean;
};

type FormState = {
  id: string;
  name: string;
  category: string;
  price: string;
  stockQty: string;
  minStockAlert: string;
  active: string;
};

const emptyForm: FormState = {
  id: '',
  name: '',
  category: brandConfig.categories[0].id,
  price: '',
  stockQty: '0',
  minStockAlert: String(brandConfig.defaults.minStockAlert),
  active: 'true',
};

export default function ProductManager({ products }: { products: ProductRow[] }) {
  const [form, setForm] = useState({ ...emptyForm });
  const [message, setMessage] = useState('');
  const [isPending, startTransition] = useTransition();
  const editing = form.id !== '';

  function updateField(key: keyof typeof emptyForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startEdit(product: ProductRow) {
    setForm({
      id: product.id,
      name: product.name,
      category: product.category,
      price: (product.priceCents / 100).toFixed(2),
      stockQty: String(product.stockQty),
      minStockAlert: String(product.minStockAlert),
      active: String(product.active),
    });
    setMessage('');
  }

  function resetForm() {
    setForm({ ...emptyForm });
    setMessage('');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = editing ? await updateProduct(data) : await createProduct(data);
      setMessage(result.ok ? 'Saved.' : result.error);
      if (result.ok) resetForm();
    });
  }

  function restock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await restockProduct(data);
      setMessage(result.ok ? `Stock is now ${result.data.stockQty}.` : result.error);
    });
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600';

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <section className="overflow-hidden rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {products.map((product) => {
              const low = product.stockQty <= product.minStockAlert;
              return (
                <tr key={product.id} className={product.active ? '' : 'opacity-50'}>
                  <td className="px-4 py-3 font-medium">
                    {product.name}
                    {!product.active && (
                      <span className="ml-2 text-xs text-slate-500">inactive</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {getCategoryLabel(product.category)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {formatCents(product.priceCents)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={low ? 'font-semibold text-red-600' : ''}>
                      {product.stockQty}
                    </span>
                    {low && <span className="ml-1 text-xs text-red-500">low</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <form onSubmit={restock} className="flex items-center gap-1">
                        <input type="hidden" name="id" value={product.id} />
                        <input
                          name="quantity"
                          type="number"
                          min="1"
                          defaultValue="1"
                          className="w-16 rounded border px-2 py-1 text-xs"
                          aria-label={`Restock ${product.name}`}
                        />
                        <button
                          type="submit"
                          disabled={isPending}
                          className="rounded border px-2 py-1 text-xs hover:bg-slate-100 disabled:opacity-50"
                        >
                          + stock
                        </button>
                      </form>
                      <button
                        type="button"
                        onClick={() => startEdit(product)}
                        className="rounded border px-2 py-1 text-xs hover:bg-slate-100"
                      >
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="space-y-4 rounded-xl border bg-white p-5">
        <h2 className="text-lg font-semibold">
          {editing ? 'Edit product' : 'New product'}
        </h2>
        <form onSubmit={submit} className="space-y-3">
          {editing && <input type="hidden" name="id" value={form.id} />}
          <label className="block text-sm">
            Name
            <input
              name="name"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className={inputClass}
              required
            />
          </label>
          <label className="block text-sm">
            Category
            <select
              name="category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className={inputClass}
            >
              {brandConfig.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Price ({brandConfig.currency.active})
            <input
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              value={form.price}
              onChange={(e) => updateField('price', e.target.value)}
              className={inputClass}
              required
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              Stock
              <input
                name="stockQty"
                type="number"
                min="0"
                value={form.stockQty}
                onChange={(e) => updateField('stockQty', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block text-sm">
              Alert at
              <input
                name="minStockAlert"
                type="number"
                min="0"
                value={form.minStockAlert}
                onChange={(e) => updateField('minStockAlert', e.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <label className="block text-sm">
            Active
            <select
              name="active"
              value={form.active}
              onChange={(e) => updateField('active', e.target.value)}
              className={inputClass}
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </label>
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-lg bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {isPending ? 'Saving…' : editing ? 'Save changes' : 'Create product'}
            </button>
            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border px-4 py-2 hover:bg-slate-100"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        {message && <p className="text-sm text-slate-600">{message}</p>}
      </section>
    </div>
  );
}
