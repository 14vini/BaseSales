'use client';

import { useState, useTransition, type FormEvent } from 'react';
import {
  brandConfig,
  getCategoryLabel,
} from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { createProduct, restockProduct, updateProduct } from '@/app/actions';
import Button from '@/shared/ui/Button';
import EmptyState from '@/shared/ui/EmptyState';

type ProductRow = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
  minStockAlert: number;
  imageUrl: string | null;
  active: boolean;
};

type FormState = {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  price: string;
  stockQty: string;
  minStockAlert: string;
  active: string;
};

const emptyForm: FormState = {
  id: '',
  name: '',
  category: brandConfig.categories[0].id,
  imageUrl: '',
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
      imageUrl: product.imageUrl ?? '',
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
    data.set('imageUrl', form.imageUrl);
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

  const fieldClass =
    'mt-1.5 w-full rounded-field border border-line bg-surface-soft px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/70 focus:border-accent focus:bg-surface focus:shadow-soft user-invalid:border-stock user-invalid:bg-accent-soft/40';

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
      <section className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-bold text-ink">Catalog</h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              {products.length} product{products.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {products.length === 0 ? (
          <EmptyState
            title="No products yet"
            description="Create your first product to start selling."
          />
        ) : (
          <ul className="space-y-3">
            {products.map((product) => {
              const low = product.stockQty <= product.minStockAlert;
              return (
                <li
                  key={product.id}
                  className="rounded-card border border-line bg-surface-soft p-4 shadow-soft transition-colors hover:border-accent/60 hover:bg-surface"
                >
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {product.imageUrl && (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          loading="lazy"
                          className="h-10 w-10 shrink-0 rounded-field border border-line object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">{product.name}</p>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          {getCategoryLabel(product.category)}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-ink">
                        {formatCents(product.priceCents)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          product.active
                            ? 'bg-accent-soft text-ink'
                            : 'bg-surface text-ink-soft ring-1 ring-line'
                        }`}
                      >
                        {product.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                        Stock
                      </span>
                      <span className="text-sm font-bold text-ink">{product.stockQty}</span>
                      {low && (
                        <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-stock">
                          Low · alert at {product.minStockAlert}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <form onSubmit={restock} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={product.id} />
                        <input
                          name="quantity"
                          type="number"
                          min="1"
                          defaultValue="1"
                          className="w-16 rounded-field border border-line bg-surface px-2 py-1.5 text-xs text-ink outline-none transition-colors focus:border-accent focus:shadow-soft"
                          aria-label={`Restock ${product.name}`}
                        />
                        <Button
                          type="submit"
                          size="sm"
                          variant="accent"
                          disabled={isPending}
                          className="rounded-full!"
                        >
                          + stock
                        </Button>
                      </form>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(product)}
                        className="rounded-full!"
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="h-fit rounded-card border border-line bg-surface p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-ink">
              {editing ? 'Edit product' : 'New product'}
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              {editing ? 'Update the details below.' : 'Add a new item to the catalog.'}
            </p>
          </div>
          {editing && (
            <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-ink">
              Editing
            </span>
          )}
        </div>

        <form onSubmit={submit} className="space-y-3">
          {editing && <input type="hidden" name="id" value={form.id} />}
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            Name
            <input
              name="name"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className={fieldClass}
              required
            />
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            Category
            <select
              name="category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className={fieldClass}
            >
              {brandConfig.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            Image URL (optional)
            <input
              name="imageUrl"
              type="url"
              value={form.imageUrl}
              onChange={(e) => updateField('imageUrl', e.target.value)}
              placeholder="https://example.com/photo.jpg"
              className={fieldClass}
            />
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            Price ({brandConfig.currency.active})
            <input
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              value={form.price}
              onChange={(e) => updateField('price', e.target.value)}
              className={fieldClass}
              required
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Stock
              <input
                name="stockQty"
                type="number"
                min="0"
                value={form.stockQty}
                onChange={(e) => updateField('stockQty', e.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="block text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Alert at
              <input
                name="minStockAlert"
                type="number"
                min="0"
                value={form.minStockAlert}
                onChange={(e) => updateField('minStockAlert', e.target.value)}
                className={fieldClass}
              />
            </label>
          </div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink-soft">
            Active
            <select
              name="active"
              value={form.active}
              onChange={(e) => updateField('active', e.target.value)}
              className={fieldClass}
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </label>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-full!"
            >
              {isPending ? 'Saving…' : editing ? 'Save changes' : 'Create product'}
            </Button>
            {editing && (
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="rounded-full!"
              >
                Cancel
              </Button>
            )}
          </div>
        </form>

        {message && (
          <p
            role="status"
            aria-live="polite"
            className="mt-4 rounded-field bg-surface-soft px-3 py-2 text-sm text-ink-soft"
          >
            {message}
          </p>
        )}
      </section>
    </div>
  );
}
