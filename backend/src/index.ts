/** Backend public API. */

export { prisma } from './lib/db';
export {
  checkCredentials,
  createSession,
  sessionCookieName,
  verifySession,
} from './lib/auth';
export { brandConfig, getCategoryLabel, getPaymentMethodLabel } from './lib/brand-config';
export type {
  CategoryId,
  CurrencyCode,
  PaymentMethodId,
  StoreCategory,
} from './lib/brand-config';
export { formatCents, fromCents, parsePriceToCents, toCents } from './lib/money';
export {
  readString,
  requireCategory,
  requireId,
  requireInt,
  requirePaymentMethod,
  requirePriceCents,
  requireString,
} from './lib/validation';
export { isLowStock } from './lib/stock';
export { CheckoutError, ValidationError, toErrorMessage } from './lib/errors';
export type {
  ActionResult,
  CheckoutInput,
  CheckoutLineInput,
  CheckoutResultData,
} from './lib/action-types';
export { fail, ok } from './lib/action-types';
export { createProduct, restockProduct, updateProduct } from './actions/product-actions';
export { processCheckout } from './actions/pos-actions';
export { getDailyDashboard } from './queries/dashboard-queries';
export type {
  DashboardData,
  DashboardSale,
  DashboardSaleItem,
  PaymentBreakdown,
} from './queries/dashboard-queries';
export { getPosCatalog } from './queries/pos-queries';
export type { PosCatalog, PosCatalogProduct } from './queries/pos-queries';
