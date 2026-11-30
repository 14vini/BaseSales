import type { ServiceTypeId } from '@basesales/backend';
import { brandConfig } from '@basesales/backend/shared/brand-config';

const serviceLabels: Record<ServiceTypeId, string> = {
  COUNTER: 'Counter',
  DINE_IN: 'Dine in',
  TAKE_AWAY: 'Take away',
  DELIVERY: 'Delivery',
};

export function serviceLabel(id: ServiceTypeId): string {
  return serviceLabels[id] ?? id;
}

export function shortId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

export function dateTimeLabel(iso: string): string {
  return new Date(iso).toLocaleString(brandConfig.locale, {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}
