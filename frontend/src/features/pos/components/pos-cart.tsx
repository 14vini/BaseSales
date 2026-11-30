'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { ServiceTypeId } from '@basesales/backend';
import {
  brandConfig,
  getCategoryLabel,
  getPaymentMethodLabel,
  isPaymentMethodId,
  type PaymentMethodId,
} from '@basesales/backend/shared/brand-config';
import { formatCents } from '@basesales/backend/shared/money';
import { getTables, processCheckout } from '@/app/actions';
import {
  OFFLINE_SYNC_EVENT,
  createQueueId,
  dequeue,
  enqueue,
  readQueue,
  type QueuedCheckout,
} from '@/features/offline/offline-queue';
import AppShell from '@/shared/ui/AppShell';
import Button from '@/shared/ui/Button';
import CategoryTabs from '@/shared/ui/CategoryTabs';
import EmptyState from '@/shared/ui/EmptyState';
import OrderPanel from '@/shared/ui/OrderPanel';
import Toast from '@/shared/ui/Toast';
import ProductCard from '@/shared/ui/ProductCard';
import SearchField from '@/shared/ui/SearchField';
import './receipt.css';

type PosProduct = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
  imageUrl: string | null;
  lowStock: boolean;
};

type PosTable = { id: string; number: number; label: string };

type ReceiptLine = {
  name: string;
  quantity: number;
  priceLabel: string;
};

type Receipt = {
  saleId: string;
  totalCents: number;
  itemCount: number;
  method: PaymentMethodId;
  createdAt: string;
  lines: ReceiptLine[];
};

const categories = [
  { id: 'all', label: 'All' },
  ...brandConfig.categories.map((category) => ({
    id: category.id,
    label: category.label,
  })),
];

const serviceModes: { id: ServiceTypeId; label: string }[] = [
  { id: 'COUNTER', label: 'Counter' },
  { id: 'DINE_IN', label: 'Dine In' },
  { id: 'TAKE_AWAY', label: 'Take Away' },
  { id: 'DELIVERY', label: 'Delivery' },
];

const sizes = ['Tall', 'Grande', 'Venti', 'Trenta'];

const favouriteCategoryIds = ['coffee', 'breads'];

const plantMilkModifier = 'Plant milk';

const shortcutHints = [
  { keys: '/', label: 'Search' },
  { keys: '1–4', label: 'Payment' },
  { keys: 'Enter', label: 'Checkout' },
  { keys: 'Esc', label: 'Clear' },
];

const SCAN_GAP_MS = 60;
const SCAN_MIN_CHARS = 2;
const emptyScan = { startedAt: 0, lastAt: 0, count: 0 };
const LAST_SALE_KEY = 'basesales:last-sale';

type SavedSaleLine = { productId: string; quantity: number };
type SavedSale = { items: SavedSaleLine[]; paymentMethod: PaymentMethodId };

type QueuedServiceCheckout = QueuedCheckout & {
  serviceType?: ServiceTypeId;
  tableId?: string;
  customerName?: string;
};

function readLastSale(products: PosProduct[]): SavedSale | null {
  try {
    const raw = window.localStorage.getItem(LAST_SALE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const { items, paymentMethod } = parsed as { items?: unknown; paymentMethod?: unknown };
    if (!Array.isArray(items) || items.length === 0) return null;
    if (typeof paymentMethod !== 'string' || !isPaymentMethodId(paymentMethod)) return null;

    const valid: SavedSaleLine[] = [];
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const { productId, quantity } = item as { productId?: unknown; quantity?: unknown };
      if (typeof productId !== 'string' || typeof quantity !== 'number') continue;
      if (!Number.isFinite(quantity)) continue;
      const product = products.find((entry) => entry.id === productId);
      if (!product || product.stockQty <= 0) continue;
      valid.push({
        productId,
        quantity: Math.min(product.stockQty, Math.max(1, Math.floor(quantity))),
      });
    }

    return valid.length > 0 ? { items: valid, paymentMethod } : null;
  } catch {
    return null;
  }
}

function rememberLastSale(sale: SavedSale) {
  try {
    window.localStorage.setItem(LAST_SALE_KEY, JSON.stringify(sale));
  } catch {
    // Storage may be unavailable; checkout still succeeds.
  }
}

function playSuccessCue() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(30);
    }
  } catch {
    // Haptics are optional.
  }
  try {
    if (!window.AudioContext) return;
    const context = new window.AudioContext();
    const start = context.currentTime;
    for (const [index, frequency] of [660, 880].entries()) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const at = start + index * 0.09;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.04, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(at);
      oscillator.stop(at + 0.14);
    }
    window.setTimeout(() => {
      void context.close().catch(() => {});
    }, 350);
  } catch {
    // Audio is optional and must never block checkout.
  }
}

function formatReceiptDate(iso: string) {
  return new Intl.DateTimeFormat(brandConfig.locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export default function PosCart({ products }: { products: PosProduct[] }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(
    brandConfig.paymentMethods[0].id,
  );
  const [size, setSize] = useState(sizes[0]);
  const [plantMilk, setPlantMilk] = useState(false);
  const [customerPhone, setCustomerPhone] = useState('');
  const [serviceType, setServiceType] = useState<ServiceTypeId>('COUNTER');
  const [tableId, setTableId] = useState('');
  const [tables, setTables] = useState<PosTable[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [tableNotice, setTableNotice] = useState('');
  const [online, setOnline] = useState(true);
  const [message, setMessage] = useState('');
  const [syncNotice, setSyncNotice] = useState('');
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);
  const [cartSheetOpen, setCartSheetOpen] = useState(false);
  const [lastSale, setLastSale] = useState<SavedSale | null>(null);
  const [isPending, startTransition] = useTransition();
  const searchRef = useRef<HTMLInputElement>(null);
  const cartToggleRef = useRef<HTMLButtonElement>(null);
  const cartCloseRef = useRef<HTMLButtonElement>(null);
  const scanRef = useRef({ ...emptyScan });
  const syncingRef = useRef(false);
  const successTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);
  const sheetWasOpenRef = useRef(false);

  const phoneDigits = customerPhone.replace(/\D/g, '');
  const serviceFields = useMemo(
    () => ({
      serviceType,
      ...(serviceType === 'DINE_IN' && tableId ? { tableId } : {}),
      ...(customerName.trim() ? { customerName: customerName.trim() } : {}),
    }),
    [serviceType, tableId, customerName],
  );

  useEffect(() => {
    function update() {
      setOnline(navigator.onLine);
    }

    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) setLastSale(readLastSale(products));
    });
    return () => {
      active = false;
    };
  }, [products]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const result = await getTables();
        if (!active) return;
        if (result.ok) {
          setTables(result.data);
        } else {
          setTableNotice('Tables are unavailable right now.');
        }
      } catch {
        if (active) setTableNotice('Tables are unavailable right now.');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!message && !showSuccessToast && !syncNotice) return;
    const timeout = window.setTimeout(() => {
      setMessage('');
      setShowSuccessToast(false);
      setSyncNotice('');
    }, 4000);
    return () => window.clearTimeout(timeout);
  }, [message, showSuccessToast, syncNotice]);

  const clearSuccessTimer = useCallback(() => {
    if (successTimerRef.current !== null) {
      window.clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }
  }, []);

  const clearAddedNotice = useCallback(() => {
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
      addedTimerRef.current = null;
    }
    setAddedNotice(null);
  }, []);

  const showAddedNotice = useCallback((name: string) => {
    if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
    setAddedNotice(name);
    addedTimerRef.current = window.setTimeout(() => {
      setAddedNotice(null);
      addedTimerRef.current = null;
    }, 1400);
  }, []);

  useEffect(
    () => () => {
      if (successTimerRef.current !== null) window.clearTimeout(successTimerRef.current);
      if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (cartSheetOpen) {
      sheetWasOpenRef.current = true;
      cartCloseRef.current?.focus();
    } else if (sheetWasOpenRef.current) {
      sheetWasOpenRef.current = false;
      cartToggleRef.current?.focus();
    }
  }, [cartSheetOpen]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1280px)');
    function closeOnDesktop() {
      if (media.matches) setCartSheetOpen(false);
    }
    media.addEventListener('change', closeOnDesktop);
    return () => media.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!cartSheetOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [cartSheetOpen]);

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

  const favourites = useMemo(
    () =>
      favouriteCategoryIds
        .flatMap((category) => products.filter((product) => product.category === category))
        .slice(0, 4),
    [products],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    for (const product of products) {
      counts[product.category] = (counts[product.category] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const cart = useMemo(
    () =>
      products
        .filter((product) => (quantities[product.id] ?? 0) > 0)
        .map((product) => ({ product, quantity: quantities[product.id] })),
    [products, quantities],
  );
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
    if ((quantities[product.id] ?? 0) >= product.stockQty) return;
    setMessage('');
    setQuantities((current) => ({
      ...current,
      [product.id]: Math.min(product.stockQty, (current[product.id] ?? 0) + 1),
    }));
    showAddedNotice(product.name);
  }

  function changeCartQuantity(id: string, quantity: number) {
    const product = products.find((item) => item.id === id);
    if (product) changeQuantity(id, quantity, product.stockQty);
  }

  function clearCart() {
    setQuantities({});
    setMessage('');
    clearAddedNotice();
  }

  function repeatLastSale() {
    if (!lastSale) return;
    const restored: Record<string, number> = {};
    for (const line of lastSale.items) {
      const product = products.find((entry) => entry.id === line.productId);
      if (product && product.stockQty > 0) {
        restored[line.productId] = Math.min(product.stockQty, line.quantity);
      }
    }
    if (Object.keys(restored).length === 0) {
      setLastSale(null);
      return;
    }
    setQuantities(restored);
    setPaymentMethod(lastSale.paymentMethod);
    setMessage('');
    clearAddedNotice();
  }

  const checkout = useCallback(() => {
    if (cart.length === 0) return;
    const items = cart.map((line) => ({
      productId: line.product.id,
      quantity: line.quantity,
      variantLabel: size,
      modifiers: plantMilk ? [plantMilkModifier] : [],
    }));

    if (!online) {
      const queued: QueuedServiceCheckout = {
        id: createQueueId(),
        items,
        paymentMethod,
        ...(phoneDigits ? { customerPhone: phoneDigits } : {}),
        ...serviceFields,
        queuedAt: new Date().toISOString(),
      };
      enqueue(queued);
      const saved: SavedSale = {
        items: cart.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
        paymentMethod,
      };
      rememberLastSale(saved);
      setLastSale(saved);
      playSuccessCue();
      setQuantities({});
      setMessage('Sale queued — it will sync when the connection returns.');
      setShowSuccessToast(false);
      setSyncNotice('');
      clearSuccessTimer();
      setCheckoutSuccess(false);
      clearAddedNotice();
      return;
    }

    startTransition(async () => {
      const result = await processCheckout({
        items,
        paymentMethod,
        ...(phoneDigits ? { customerPhone: phoneDigits } : {}),
        ...serviceFields,
      });
      if (result.ok) {
        const saved: SavedSale = {
          items: cart.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
          paymentMethod,
        };
        rememberLastSale(saved);
        setLastSale(saved);
        playSuccessCue();
        setReceipt({
          ...result.data,
          method: paymentMethod,
          createdAt: new Date().toISOString(),
          lines: cart.map((line) => ({
            name: `${line.product.name} · ${size}${plantMilk ? ` · ${plantMilkModifier}` : ''}`,
            quantity: line.quantity,
            priceLabel: formatCents(line.product.priceCents * line.quantity),
          })),
        });
        setShowSuccessToast(true);
        setQuantities({});
        setMessage('');
        setSyncNotice('');
        clearAddedNotice();
        clearSuccessTimer();
        setCheckoutSuccess(true);
        successTimerRef.current = window.setTimeout(() => {
          setCheckoutSuccess(false);
          successTimerRef.current = null;
        }, 1400);
      } else {
        setMessage(result.error);
        setShowSuccessToast(false);
        setSyncNotice('');
        clearSuccessTimer();
        setCheckoutSuccess(false);
      }
    });
  }, [cart, paymentMethod, size, plantMilk, phoneDigits, serviceFields, online, clearSuccessTimer, clearAddedNotice]);

  const syncQueue = useCallback(() => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    if (syncingRef.current) return;
    const queue = readQueue() as QueuedServiceCheckout[];
    if (queue.length === 0) return;

    syncingRef.current = true;
    void (async () => {
      let synced = 0;
      let failure = '';
      try {
        for (const entry of queue) {
          if (typeof navigator !== 'undefined' && !navigator.onLine) {
            failure = 'Connection lost during sync.';
            break;
          }
          const result = await processCheckout({
            items: entry.items,
            paymentMethod: entry.paymentMethod,
            ...(entry.customerPhone ? { customerPhone: entry.customerPhone } : {}),
            ...(entry.serviceType ? { serviceType: entry.serviceType } : {}),
            ...(entry.tableId ? { tableId: entry.tableId } : {}),
            ...(entry.customerName ? { customerName: entry.customerName } : {}),
          });
          if (!result.ok) {
            failure = result.error;
            break;
          }
          dequeue(entry.id);
          synced += 1;
        }
      } catch {
        failure = 'Could not sync queued sales.';
      } finally {
        syncingRef.current = false;
      }

      if (failure) {
        const prefix = synced > 0 ? `${synced} queued sale(s) synced. ` : '';
        setMessage(`${prefix}Could not sync the next sale: ${failure}`);
        setShowSuccessToast(false);
        setSyncNotice('');
        return;
      }
      setSyncNotice(`${synced} queued sale(s) synced.`);
      setMessage('');
      setShowSuccessToast(false);
    })();
  }, []);

  useEffect(() => {
    syncQueue();
    window.addEventListener('online', syncQueue);
    window.addEventListener(OFFLINE_SYNC_EVENT, syncQueue);
    return () => {
      window.removeEventListener('online', syncQueue);
      window.removeEventListener(OFFLINE_SYNC_EVENT, syncQueue);
    };
  }, [syncQueue]);

  function handleSearchKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') return;

    if (event.key === 'Enter') {
      const scan = scanRef.current;
      const now = Date.now();
      if (scan.count >= SCAN_MIN_CHARS && now - scan.lastAt <= SCAN_GAP_MS) {
        const code = event.currentTarget.value.trim().toLocaleLowerCase();
        const match = products.find(
          (product) =>
            product.id.toLocaleLowerCase() === code ||
            product.name.toLocaleLowerCase() === code,
        );
        if (match) {
          event.preventDefault();
          addProduct(match);
          setQuery('');
          scanRef.current = { ...emptyScan };
          event.currentTarget.blur();
          return;
        }
      }
      scanRef.current = { ...emptyScan };
      return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const scan = scanRef.current;
      scanRef.current =
        scan.count > 0 && now - scan.lastAt <= SCAN_GAP_MS
          ? { startedAt: scan.startedAt, lastAt: now, count: scan.count + 1 }
          : { startedAt: now, lastAt: now, count: 1 };
    } else {
      scanRef.current = { ...emptyScan };
    }
  }

  function printReceipt() {
    window.print();
  }

  useEffect(() => {
    function isTyping(target: EventTarget | null) {
      if (!(target instanceof HTMLElement)) return false;
      return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (cartSheetOpen) {
          setCartSheetOpen(false);
          return;
        }
        setQuery('');
        scanRef.current = { ...emptyScan };
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        return;
      }
      if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === '/') {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }
      if (/^[1-4]$/.test(event.key)) {
        const method = brandConfig.paymentMethods[Number(event.key) - 1];
        if (method) {
          setPaymentMethod(method.id);
          setMessage('');
        }
        return;
      }
      if (
        event.key === 'Enter' &&
        cart.length > 0 &&
        !isPending &&
        !(
          event.target instanceof Element &&
          event.target.closest('button, a, [role="button"]')
        )
      ) {
        event.preventDefault();
        checkout();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cart.length, checkout, isPending, cartSheetOpen]);

  const orderPanel = (
    <OrderPanel
      title="Current sale"
      lines={cart.map(({ product, quantity }) => ({
        id: product.id,
        name: product.name,
        subtitle: `${getCategoryLabel(product.category)} · ${size}${plantMilk ? ` · ${plantMilkModifier}` : ''} · ${formatCents(product.priceCents)} each`,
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
      busy={isPending}
      success={checkoutSuccess}
    >
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <span className="text-ink-soft">Discount</span>
        <span className="text-ink">{formatCents(0)}</span>
      </div>
    </OrderPanel>
  );

  return (
    <AppShell
      active="pos"
      title="Point of Sale"
      search={
        <SearchField
          ref={searchRef}
          aria-label="Search products"
          placeholder="Scan or search…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleSearchKeyDown}
        />
      }
    >
      <div className="space-y-5 pb-24 xl:pb-0">
        <section
          aria-label="Service details"
          className="flex flex-wrap items-end gap-x-4 gap-y-3 rounded-tile border border-line bg-surface px-3 py-2.5"
        >
          <div role="group" aria-label="Service mode" className="flex min-w-0 flex-wrap items-center gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
              Service
            </span>
            {serviceModes.map((mode) => {
              const selected = mode.id === serviceType;
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setServiceType(mode.id);
                    setTableNotice('');
                  }}
                  className={`rounded-full border px-2.5 py-1 text-xs transition-colors motion-reduce:transition-none ${
                    selected
                      ? 'border-success bg-success font-semibold text-on-success'
                      : 'border-line bg-surface text-ink-soft hover:border-success hover:text-ink'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          {serviceType === 'DINE_IN' && (
            <div className="flex min-w-0 items-center gap-2">
              <label htmlFor="pos-table" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                Table
              </label>
              <select
                id="pos-table"
                aria-label="Select a table"
                value={tableId}
                onChange={(event) => {
                  setTableId(event.target.value);
                  setTableNotice('');
                }}
                className="max-w-full rounded-field border border-line bg-surface px-2 py-1 text-xs text-ink outline-none focus:border-ink"
              >
                <option value="">Select a table</option>
                {tables.map((table) => (
                  <option key={table.id} value={table.id}>
                    T{table.number} · {table.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex min-w-0 items-center gap-2">
            <label
              htmlFor="pos-customer-name"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft"
            >
              Customer name
            </label>
            <input
              id="pos-customer-name"
              type="text"
              maxLength={80}
              autoComplete="name"
              aria-label="Customer name (optional)"
              placeholder="Optional"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              className="w-32 min-w-0 rounded-field border border-line bg-surface px-2 py-1 text-xs text-ink outline-none placeholder:text-ink-soft focus:border-ink"
            />
          </div>

          {serviceType === 'DINE_IN' && tableNotice && (
            <p role="status" className="w-full text-xs text-danger">
              {tableNotice}
            </p>
          )}
        </section>

        {favourites.length > 0 && (
          <div role="group" aria-label="Quick add" className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
              Quick add
            </span>
            {favourites.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => addProduct(product)}
                disabled={product.stockQty <= 0}
                aria-label={`Quick add ${product.name}`}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-ink transition-colors hover:border-ink hover:bg-surface-soft disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
              >
                <span className="max-w-[8rem] truncate sm:max-w-none">{product.name}</span>
                <span className="hidden font-semibold text-ink-soft sm:inline">
                  {formatCents(product.priceCents)}
                </span>
                <span aria-hidden="true" className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-success-soft text-[11px] font-bold text-success">
                  +
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={repeatLastSale}
            disabled={!lastSale}
            aria-label="Repeat last sale"
            title={lastSale ? 'Restore your last sale' : 'No previous sale to repeat'}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="h-3.5 w-3.5">
              <path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Repeat last sale
          </button>
        </div>

        <CategoryTabs
          categories={categories}
          activeId={activeCategory}
          onChange={setActiveCategory}
          counts={categoryCounts}
        />

        <div
          role="group"
          aria-label="Keyboard shortcuts"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-soft"
        >
          <span className="font-semibold uppercase tracking-wide">Shortcuts</span>
          {shortcutHints.map((hint) => (
            <span key={hint.keys}>
              <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-semibold text-ink">
                {hint.keys}
              </kbd>{' '}
              {hint.label}
            </span>
          ))}
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="Products" className="min-w-0 scroll-mt-24 space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-tile border border-line bg-surface px-3 py-2">
              <div role="group" aria-label="Size" className="flex flex-wrap items-center gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  Size
                </span>
                {sizes.map((option) => {
                  const selected = option === size;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSize(option)}
                      className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                        selected
                          ? 'border-ink bg-ink font-semibold text-white'
                          : 'border-line bg-surface text-ink-soft hover:border-ink hover:text-ink'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              <span aria-hidden="true" className="h-4 w-px bg-line" />
              <button
                type="button"
                role="switch"
                aria-checked={plantMilk}
                onClick={() => setPlantMilk((current) => !current)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  plantMilk
                    ? 'border-ink bg-ink font-semibold text-white'
                    : 'border-line bg-surface text-ink-soft hover:border-ink hover:text-ink'
                }`}
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                Plant milk
              </button>
              <span aria-hidden="true" className="h-4 w-px bg-line" />
              <div className="flex items-center gap-2">
                <label
                  htmlFor="customer-phone"
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft"
                >
                  Customer phone (for stamps)
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  aria-label="Customer phone (for stamps)"
                  placeholder="Optional"
                  value={customerPhone}
                  onChange={(event) =>
                    setCustomerPhone(event.target.value.replace(/\D/g, '').slice(0, 15))
                  }
                  className="w-28 rounded-field border border-line bg-surface px-2 py-1 text-xs text-ink outline-none placeholder:text-ink-soft focus:border-ink"
                />
              </div>
            </div>

            {visibleProducts.length === 0 ? (
              <EmptyState
                title="No products found"
                description="Try another category or search term."
              />
            ) : (
              <div key={activeCategory} className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {visibleProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="category-enter"
                    style={{ animationDelay: `${Math.min(index, 11) * 35}ms` }}
                  >
                    <ProductCard
                      product={product}
                      priceLabel={formatCents(product.priceCents)}
                      imageUrl={product.imageUrl}
                      lowStock={product.lowStock}
                      outOfStock={product.stockQty <= 0}
                      onAdd={() => addProduct(product)}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="sticky top-24 hidden self-start space-y-4 overflow-y-auto xl:block xl:max-h-[calc(100vh-7rem)]">
            <section aria-label="Payment method" className="border-y border-line py-3">
              <h2 className="text-base font-semibold text-ink">Payment method</h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {brandConfig.paymentMethods.map((method, index) => {
                  const selected = method.id === paymentMethod;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      aria-pressed={selected}
                      aria-label={`${method.label} (${index + 1})`}
                      onClick={() => {
                        setPaymentMethod(method.id);
                        setMessage('');
                      }}
                      className={`rounded-full border px-4 py-3 text-[15px] font-medium transition-colors ${
                        selected
                          ? 'border-brand bg-brand font-semibold text-on-brand'
                          : 'border-line bg-surface text-ink hover:border-brand-line hover:bg-brand-soft'
                      }`}
                    >
                      {method.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {orderPanel}
          </aside>
        </div>
      </div>

      <div className="fixed bottom-0 left-16 right-0 z-30 xl:hidden sm:left-44">
        {cartSheetOpen && (
          <button
            type="button"
            aria-label="Close cart sheet"
            onClick={() => setCartSheetOpen(false)}
            className="fixed inset-0 h-full w-full cursor-default bg-ink/30"
          />
        )}
        <div className="relative mx-auto max-w-[1600px] px-3 pb-3">
          <button
            ref={cartToggleRef}
            type="button"
            aria-label={`Open cart, ${formatCents(subtotalCents)}, ${cart.length} item(s)`}
            onClick={() => setCartSheetOpen(true)}
            className={`mx-auto h-14 w-full max-w-md items-center justify-between gap-3 rounded-full border border-line bg-surface px-5 shadow-card ${cartSheetOpen ? 'hidden' : 'flex'}`}
          >
            <span className="min-w-0 text-left">
              <span className="block text-sm font-bold leading-tight text-ink">
                {formatCents(subtotalCents)}
              </span>
              <span className="block truncate text-[11px] text-ink-soft">
                {getPaymentMethodLabel(paymentMethod)} · {cart.length} item(s)
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2 text-ink">
              <span className="text-xs font-semibold">Cart</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="h-4 w-4">
                <path d="m6 15 6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>

          {cartSheetOpen && (
            <section
              id="mobile-cart-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Cart checkout"
              className="max-h-[80vh] overflow-y-auto rounded-tile border border-line bg-surface p-4 shadow-card"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">Current sale</p>
                  <p className="truncate text-xs text-ink-soft">
                    {getPaymentMethodLabel(paymentMethod)} · {cart.length} item(s)
                  </p>
                </div>
                <button
                  ref={cartCloseRef}
                  type="button"
                  onClick={() => setCartSheetOpen(false)}
                  aria-label="Collapse cart"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-surface-soft motion-reduce:transition-none"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="h-4 w-4">
                    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <div role="group" aria-label="Payment method" className="mt-3 flex flex-wrap gap-2">
                {brandConfig.paymentMethods.map((method, index) => {
                  const selected = method.id === paymentMethod;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      aria-pressed={selected}
                      aria-label={`${method.label} (${index + 1})`}
                      onClick={() => {
                        setPaymentMethod(method.id);
                        setMessage('');
                      }}
                      className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-colors motion-reduce:transition-none ${
                        selected
                          ? 'border-brand bg-brand font-semibold text-on-brand'
                          : 'border-line bg-surface text-ink hover:border-brand-line hover:bg-brand-soft'
                      }`}
                    >
                      {method.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3">{orderPanel}</div>
            </section>
          )}
        </div>
      </div>

      {addedNotice && (
        <Toast tone="success" message={`Added ${addedNotice}`} />
      )}

      {message && (
        <Toast tone="error" message={message} onDismiss={() => setMessage('')} />
      )}

      {syncNotice && (
        <Toast tone="info" message={syncNotice} onDismiss={() => setSyncNotice('')} />
      )}

      {showSuccessToast && receipt && (
        <Toast
          tone="success"
          message={
            <>
              Sale {receipt.saleId} confirmed · {receipt.itemCount} item(s) ·{' '}
              {getPaymentMethodLabel(receipt.method)} · {formatCents(receipt.totalCents)}
            </>
          }
          action={
            <Button variant="outline" size="sm" onClick={printReceipt} aria-label="Print receipt">
              Print receipt
            </Button>
          }
        />
      )}

      {receipt && !showSuccessToast && (
        <div className="fixed bottom-24 right-5 z-40 xl:bottom-5">
          <Button
            variant="outline"
            size="sm"
            onClick={printReceipt}
            aria-label="Print receipt"
            className="shadow-soft"
          >
            Print receipt
          </Button>
        </div>
      )}

      {receipt && (
        <section className="receipt-print" aria-label="Printable receipt">
          <div className="receipt-head">
            <p className="receipt-store">{brandConfig.storeName}</p>
            <p className="receipt-tagline">{brandConfig.tagline}</p>
          </div>
          <dl className="receipt-meta">
            <div>
              <dt>Sale</dt>
              <dd>{receipt.saleId}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{formatReceiptDate(receipt.createdAt)}</dd>
            </div>
          </dl>
          <ul className="receipt-items">
            {receipt.lines.map((line, index) => (
              <li key={`${line.name}-${index}`} className="receipt-item">
                <span>
                  {line.quantity} × {line.name}
                </span>
                <span>{line.priceLabel}</span>
              </li>
            ))}
          </ul>
          <div className="receipt-total">
            <span>Total</span>
            <span>{formatCents(receipt.totalCents)}</span>
          </div>
          <p className="receipt-payment">{getPaymentMethodLabel(receipt.method)}</p>
        </section>
      )}
    </AppShell>
  );
}
