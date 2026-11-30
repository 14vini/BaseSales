'use client';

import {
  useState,
  useTransition,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  brandConfig,
  getCategoryLabel,
} from '@basesales/backend/shared/brand-config';
import { formatCents, fromCents } from '@basesales/backend/shared/money';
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

const rowGrid = 'lg:grid-cols-[minmax(0,1fr)_5rem_7rem_6rem_6rem_13rem]';

function initialFor(value: string) {
  return value.trim().charAt(0).toUpperCase() || 'B';
}

function PriceCell({
  product,
  className = '',
}: {
  product: ProductRow;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const [isPending, startTransition] = useTransition();
  const canceled = useRef(false);
  const committed = useRef(false);

  function beginEdit() {
    canceled.current = false;
    committed.current = false;
    setDraft(fromCents(product.priceCents).toFixed(2));
    setFeedback(null);
    setEditing(true);
  }

  function cancelEdit() {
    canceled.current = true;
    setEditing(false);
  }

  function commit() {
    if (canceled.current || committed.current || isPending) return;
    committed.current = true;
    const data = new FormData();
    data.set('id', product.id);
    data.set('name', product.name);
    data.set('category', product.category);
    data.set('imageUrl', product.imageUrl ?? '');
    data.set('price', draft);
    data.set('stockQty', String(product.stockQty));
    data.set('minStockAlert', String(product.minStockAlert));
    data.set('active', String(product.active));
    startTransition(async () => {
      const result = await updateProduct(data);
      setEditing(false);
      setFeedback({ ok: result.ok, text: result.ok ? 'Saved.' : result.error });
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEdit();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      commit();
    }
  }

  function handleBlur() {
    if (canceled.current) {
      canceled.current = false;
      return;
    }
    commit();
  }

  return (
    <span className={`inline-flex min-w-0 flex-col items-end ${className}`}>
      {editing ? (
        <input
          autoFocus
          name="price"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          disabled={isPending}
          aria-label={`Price for ${product.name}`}
          className="w-20 rounded-field border border-line bg-surface px-1.5 py-0.5 text-right text-[13px] font-semibold tabular-nums text-ink outline-none focus:border-ink focus:shadow-soft"
        />
      ) : (
        <button
          type="button"
          onClick={beginEdit}
          title="Edit price"
          aria-label={`Edit price for ${product.name}`}
          className="max-w-full truncate text-right text-[13px] font-semibold tabular-nums text-ink underline decoration-line decoration-dotted underline-offset-4 transition-colors hover:decoration-ink motion-reduce:transition-none"
        >
          {formatCents(product.priceCents)}
        </button>
      )}
      {feedback && (
        <span
          role="status"
          aria-live="polite"
          title={feedback.text}
          className={`max-w-full truncate text-[10px] leading-tight ${
            feedback.ok ? 'text-success' : 'text-red-600 dark:text-red-400'
          }`}
        >
          {feedback.text}
        </span>
      )}
    </span>
  );
}

export default function ProductManager({
  products,
  children,
}: {
  products: ProductRow[];
  children?: ReactNode;
}) {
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
    'mt-1 w-full rounded-field border border-line bg-surface px-2.5 py-1.5 text-[13px] text-ink outline-none transition-colors placeholder:text-ink-soft/70 focus:border-ink focus:shadow-soft user-invalid:border-ink user-invalid:bg-surface-soft user-invalid:ring-1 user-invalid:ring-ink';

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-3">
        <section aria-label="Catalog" className="min-w-0">
          <div className="flex items-baseline justify-between gap-3 pb-2">
            <h2 className="text-sm font-semibold text-ink">Catalog</h2>
            <p className="text-[11px] text-ink-soft">
              {products.length} product{products.length === 1 ? '' : 's'}
            </p>
          </div>

          {products.length === 0 ? (
            <EmptyState
              title="No products yet"
              description="Create your first product to start selling."
              className="py-8"
            />
          ) : (
            <>
              <div
                className={`hidden items-center gap-3 border-b border-line px-1 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink lg:grid ${rowGrid}`}
              >
                <span>Product</span>
                <span>Category</span>
                <span className="text-right">Price</span>
                <span>Stock</span>
                <span>Status</span>
                <span className="text-right">Actions</span>
              </div>
              <ul className="divide-y divide-line">
                {products.map((product) => {
                  const low = product.stockQty <= product.minStockAlert;
                  const categoryLabel = getCategoryLabel(product.category);
                  return (
                    <li
                      key={product.id}
                      className={`px-1 py-3 transition-colors hover:bg-surface-soft motion-reduce:transition-none lg:grid lg:items-center lg:gap-3 lg:py-2.5 ${rowGrid}`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            loading="lazy"
                            className="h-8 w-8 shrink-0 object-cover"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="grid h-8 w-8 shrink-0 place-items-center text-xs font-semibold text-ink-soft"
                          >
                            {initialFor(product.category)}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="truncate text-[13px] font-semibold text-ink">
                              {product.name}
                            </p>
                            <PriceCell product={product} className="lg:hidden" />
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-ink-soft lg:hidden">
                            {categoryLabel}
                          </p>
                        </div>
                      </div>

                      <span className="hidden truncate text-xs text-ink-soft lg:block">
                        {categoryLabel}
                      </span>
                      <PriceCell product={product} className="hidden lg:flex" />

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 pl-[42px] lg:contents">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-ink-soft lg:hidden">
                            Stock
                          </span>
                          <span
                            className={`text-[13px] font-semibold tabular-nums ${
                              low ? 'text-amber-700 dark:text-amber-300' : 'text-ink'
                            }`}
                          >
                            {product.stockQty}
                          </span>
                          {low && (
                            <span
                              title={`Alert at ${product.minStockAlert}`}
                              className="text-[10px] font-semibold text-amber-700 dark:text-amber-300"
                            >
                              Low · {product.minStockAlert}
                            </span>
                          )}
                        </div>
                        <span
                          className={`inline-flex w-fit items-center gap-1.5 text-[10px] font-semibold ${
                            product.active ? 'text-success' : 'text-ink-soft'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${
                              product.active ? 'bg-success' : 'bg-ink-soft/60'
                            }`}
                          />
                          {product.active ? 'Active' : 'Inactive'}
                        </span>
                        <div className="ml-auto flex items-center gap-1.5 lg:ml-0 lg:justify-end">
                          <form onSubmit={restock} className="flex items-center gap-1.5">
                            <input type="hidden" name="id" value={product.id} />
                            <input
                              name="quantity"
                              type="number"
                              min="1"
                              defaultValue="1"
                              className="w-11 rounded-field border border-line bg-surface px-1.5 py-1 text-xs text-ink outline-none transition-colors focus:border-ink focus:shadow-soft"
                              aria-label={`Restock ${product.name}`}
                            />
                            <Button
                              type="submit"
                              size="sm"
                              variant="accent"
                              disabled={isPending}
                              className="rounded-full! px-2.5!"
                            >
                              + stock
                            </Button>
                          </form>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => startEdit(product)}
                            className="rounded-full! px-2.5!"
                          >
                            Edit
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
        <div className="min-w-0 border-t border-line pt-3">{children}</div>
      </div>

      <aside className="h-fit rounded-card border border-line bg-surface xl:sticky xl:top-5">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              {editing ? 'Edit product' : 'New product'}
            </h2>
            <p className="text-[11px] text-ink-soft">
              {editing ? 'Update the details below.' : 'Add a new item to the catalog.'}
            </p>
          </div>
          {editing && (
            <span className="rounded-full border border-ink px-2 py-0.5 text-[10px] font-semibold text-ink">
              Editing
            </span>
          )}
        </div>

        <form onSubmit={submit} className="space-y-2.5 p-4">
          {editing && <input type="hidden" name="id" value={form.id} />}
          <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
            Name
            <input
              name="name"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className={fieldClass}
              required
            />
          </label>
          <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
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
          <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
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
          <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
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
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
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
            <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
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
          <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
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
          <div className="flex gap-2 pt-1">
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-full! py-2!"
            >
              {isPending ? 'Saving…' : editing ? 'Save changes' : 'Create product'}
            </Button>
            {editing && (
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="rounded-full! px-3!"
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
            className="mx-4 mb-4 rounded-field border border-line bg-surface-soft px-2.5 py-2 text-xs text-ink-soft"
          >
            {message}
          </p>
        )}
      </aside>
    </div>
  );
}
