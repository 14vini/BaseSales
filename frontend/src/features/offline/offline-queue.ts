import type { CheckoutLineInput } from '@basesales/backend';

const STORAGE_KEY = 'basesales.offline.queue';

export const OFFLINE_QUEUE_EVENT = 'basesales:offline-queue';
export const OFFLINE_SYNC_EVENT = 'basesales:offline-sync';

export type QueuedCheckout = {
  id: string;
  items: CheckoutLineInput[];
  paymentMethod: string;
  customerPhone?: string;
  queuedAt: string;
};

function notifyQueueChanged() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(OFFLINE_QUEUE_EVENT));
}

function isLine(value: unknown): value is CheckoutLineInput {
  if (typeof value !== 'object' || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.productId === 'string' &&
    typeof line.quantity === 'number' &&
    (line.variantLabel === undefined || typeof line.variantLabel === 'string') &&
    (line.modifiers === undefined ||
      (Array.isArray(line.modifiers) && line.modifiers.every((item) => typeof item === 'string')))
  );
}

function isQueuedCheckout(value: unknown): value is QueuedCheckout {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    Array.isArray(item.items) &&
    item.items.every(isLine) &&
    typeof item.paymentMethod === 'string' &&
    (item.customerPhone === undefined || typeof item.customerPhone === 'string') &&
    typeof item.queuedAt === 'string'
  );
}

export function readQueue(): QueuedCheckout[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isQueuedCheckout) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: QueuedCheckout[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    return;
  }
  notifyQueueChanged();
}

export function enqueue(item: QueuedCheckout) {
  writeQueue([...readQueue(), item]);
}

export function dequeue(id: string) {
  writeQueue(readQueue().filter((item) => item.id !== id));
}

export function clearQueue() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
  notifyQueueChanged();
}

export function createQueueId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function requestOfflineSync() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(OFFLINE_SYNC_EVENT));
}
