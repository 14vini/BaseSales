'use client';

import {
  useCallback,
  useRef,
  useState,
  useTransition,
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
import Badge from '@/shared/ui/Badge';
import Button from '@/shared/ui/Button';
import EmptyState from '@/shared/ui/EmptyState';
import Input from '@/shared/ui/Input';
import Panel from '@/shared/ui/Panel';
import Row from '@/shared/ui/Row';
import ToastHost, { type ToastItem } from '@/shared/ui/ToastHost';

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

type Notify = (tone: ToastItem['tone'], message: string) => void;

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

const rowGrid = 'lg:grid-cols-[minmax(0,1fr)_6rem_6rem_7rem_5rem_14rem]';

const selectClass =
  'h-10 w-full rounded-field border border-line-strong bg-surface px-3 text-body text-ink outline-none transition-[border-color,box-shadow] duration-[var(--motion-hover)] ease-out hover:border-[var(--color-text-tertiary)] focus:border-brand focus:ring-[3px] focus:ring-brand-soft motion-reduce:transition-none';

function initialFor(value: string) {
  return value.trim().charAt(0).toUpperCase() || 'B';
}

function PriceCell({
  product,
  notify,
  className = '',
}: {
  product: ProductRow;
  notify: Notify;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [isPending, startTransition] = useTransition();
  const canceled = useRef(false);
  const committed = useRef(false);

  function beginEdit() {
    canceled.current = false;
    committed.current = false;
    setDraft(fromCents(product.priceCents).toFixed(2));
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
      notify(result.ok ? 'success' : 'error', result.ok ? 'Price saved.' : result.error);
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
        <Input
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
          containerClassName="w-24"
          className="text-right font-semibold tabular-nums"
        />
      ) : (
        <button
          type="button"
          onClick={beginEdit}
          title="Edit price"
          aria-label={`Edit price for ${product.name}`}
          className="max-w-full truncate rounded-field px-2 py-1 text-right text-body-strong tabular-nums text-ink transition-colors duration-[var(--motion-hover)] hover:bg-surface-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transition-none"
        >
          {formatCents(product.priceCents)}
        </button>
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
  const [isPending, startTransition] = useTransition();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);
  const editing = form.id !== '';

  const notify = useCallback<Notify>((tone, message) => {
    toastId.current += 1;
    const id = `product-toast-${toastId.current}`;
    setToasts((current) => [...current, { id, tone, message }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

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
  }

  function resetForm() {
    setForm({ ...emptyForm });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    data.set('imageUrl', form.imageUrl);
    startTransition(async () => {
      const result = editing ? await updateProduct(data) : await createProduct(data);
      if (result.ok) {
        notify('success', editing ? 'Product updated.' : 'Product created.');
        resetForm();
      } else {
        notify('error', result.error);
      }
    });
  }

  function restock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await restockProduct(data);
      if (result.ok) {
        notify('success', `Stock is now ${result.data.stockQty}.`);
      } else {
        notify('error', result.error);
      }
    });
  }

  return (
    <>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <Panel className="overflow-hidden p-0!">
            <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3">
              <h2 className="text-body-strong text-ink">Catalog</h2>
              <p className="text-caption text-ink-soft">
                {products.length} product{products.length === 1 ? '' : 's'}
              </p>
            </div>

            {products.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No products yet"
                  description="Create your first product to start selling."
                />
              </div>
            ) : (
              <>
                <div
                  className={`hidden items-center gap-3 border-b border-line px-4 py-2 text-micro uppercase text-ink-soft lg:grid ${rowGrid}`}
                >
                  <span>Product</span>
                  <span>Category</span>
                  <span className="text-right">Price</span>
                  <span>Stock</span>
                  <span>Status</span>
                  <span className="text-right">Actions</span>
                </div>
                <ul className="[&>li:last-child>div]:border-b-0">
                  {products.map((product) => {
                    const low = product.stockQty <= product.minStockAlert;
                    const categoryLabel = getCategoryLabel(product.category);
                    return (
                      <li key={product.id}>
                        <Row className={`flex-wrap gap-3 lg:grid lg:items-center ${rowGrid}`}>
                          <div className="flex min-w-0 flex-1 items-center gap-3 lg:flex-none">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                loading="lazy"
                                className="h-8 w-8 shrink-0 rounded-field object-cover"
                              />
                            ) : (
                              <span
                                aria-hidden="true"
                                className="grid h-8 w-8 shrink-0 place-items-center rounded-field bg-surface-soft text-caption font-semibold text-ink-soft"
                              >
                                {initialFor(product.category)}
                              </span>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-body-strong text-ink">
                                {product.name}
                              </p>
                              <p className="truncate text-caption text-ink-soft lg:hidden">
                                {categoryLabel}
                              </p>
                            </div>
                          </div>

                          <span className="hidden truncate text-caption text-ink-soft lg:block">
                            {categoryLabel}
                          </span>

                          <PriceCell
                            product={product}
                            notify={notify}
                            className="ml-auto lg:ml-0 lg:justify-self-end"
                          />

                          <div className="flex basis-full flex-wrap items-center gap-3 lg:contents">
                            <div className="flex items-center gap-2">
                              <span className="text-caption text-ink-soft lg:hidden">
                                Stock
                              </span>
                              <span className="text-body-strong tabular-nums text-ink">
                                {product.stockQty}
                              </span>
                              {low && (
                                <Badge
                                  tone="warning"
                                  dot
                                  title={`Alert at ${product.minStockAlert}`}
                                >
                                  Low · {product.minStockAlert}
                                </Badge>
                              )}
                            </div>

                            <Badge
                              tone={product.active ? 'brand' : 'neutral'}
                              dot
                              className="w-fit"
                            >
                              {product.active ? 'Active' : 'Inactive'}
                            </Badge>

                            <div className="ml-auto flex items-center gap-2 lg:ml-0 lg:justify-end">
                              <form onSubmit={restock} className="flex items-center gap-2">
                                <input type="hidden" name="id" value={product.id} />
                                <Input
                                  name="quantity"
                                  type="number"
                                  min="1"
                                  defaultValue="1"
                                  aria-label={`Restock ${product.name}`}
                                  containerClassName="w-16"
                                  className="tabular-nums"
                                />
                                <Button type="submit" variant="secondary" disabled={isPending}>
                                  + stock
                                </Button>
                              </form>
                              <Button
                                type="button"
                                variant="ghost"
                                onClick={() => startEdit(product)}
                              >
                                Edit
                              </Button>
                            </div>
                          </div>
                        </Row>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </Panel>

          {children ? <div className="min-w-0">{children}</div> : null}
        </div>

        <aside className="h-fit xl:sticky xl:top-6">
          <Panel className="overflow-hidden p-0!">
            <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
              <div className="min-w-0">
                <h2 className="text-body-strong text-ink">
                  {editing ? 'Edit product' : 'New product'}
                </h2>
                <p className="text-caption text-ink-soft">
                  {editing ? 'Update the details below.' : 'Add a new item to the catalog.'}
                </p>
              </div>
              {editing && <Badge tone="brand">Editing</Badge>}
            </div>

            <form onSubmit={submit} className="space-y-3 p-4">
              {editing && <input type="hidden" name="id" value={form.id} />}
              <Input
                label="Name"
                name="name"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                required
              />
              <div>
                <label
                  htmlFor="product-category"
                  className="mb-1 block text-caption text-ink-soft"
                >
                  Category
                </label>
                <select
                  id="product-category"
                  name="category"
                  value={form.category}
                  onChange={(event) => updateField('category', event.target.value)}
                  className={selectClass}
                >
                  {brandConfig.categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Image URL (optional)"
                name="imageUrl"
                type="url"
                value={form.imageUrl}
                onChange={(event) => updateField('imageUrl', event.target.value)}
                placeholder="https://example.com/photo.jpg"
              />
              <Input
                label={`Price (${brandConfig.currency.active})`}
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                value={form.price}
                onChange={(event) => updateField('price', event.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Stock"
                  name="stockQty"
                  type="number"
                  min="0"
                  value={form.stockQty}
                  onChange={(event) => updateField('stockQty', event.target.value)}
                />
                <Input
                  label="Alert at"
                  name="minStockAlert"
                  type="number"
                  min="0"
                  value={form.minStockAlert}
                  onChange={(event) => updateField('minStockAlert', event.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="product-active"
                  className="mb-1 block text-caption text-ink-soft"
                >
                  Active
                </label>
                <select
                  id="product-active"
                  name="active"
                  value={form.active}
                  onChange={(event) => updateField('active', event.target.value)}
                  className={selectClass}
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
              <div className="flex gap-2 pt-1">
                <Button type="submit" disabled={isPending} className="flex-1">
                  {isPending ? 'Saving…' : editing ? 'Save changes' : 'Create product'}
                </Button>
                {editing && (
                  <Button type="button" variant="secondary" onClick={resetForm}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </Panel>
        </aside>
      </div>

      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
