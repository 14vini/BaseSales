/** Backend public API. */

export { prisma } from './infrastructure/prisma';
export {
  checkCredentials,
  createSession,
  hashPassword,
  sessionCookieName,
  verifyPassword,
  verifySession,
} from './shared/auth';
export type { OperatorRoleId } from './shared/auth';
export {
  countOperators,
  createOperator,
  findOperatorByEmail,
} from './features/auth/repository';
export type { OperatorInput, OperatorRecord } from './features/auth/repository';
export {
  brandConfig,
  getCategoryLabel,
  getPaymentMethodLabel,
} from './shared/brand-config';
export type {
  CategoryId,
  CurrencyCode,
  PaymentMethodId,
  StoreCategory,
} from './shared/brand-config';
export { formatCents, fromCents, parsePriceToCents, toCents } from './shared/money';
export {
  optionalString,
  readString,
  requireCategory,
  requireDeliveryStatus,
  requireId,
  requireInt,
  requirePaymentMethod,
  requirePriceCents,
  requireServiceType,
  requireString,
} from './shared/validation';
export { isLowStock } from './shared/stock';
export {
  CheckoutError,
  NotFoundError,
  ValidationError,
  toErrorMessage,
} from './shared/errors';
export {
  DELIVERY_STATUSES,
  SERVICE_TYPES,
} from './shared/action-types';
export type {
  ActionResult,
  CashSessionResultData,
  CheckoutInput,
  CheckoutLineInput,
  CheckoutResultData,
  DeliveryOrderView,
  DeliveryStatusId,
  DeliveryStatusView,
  LoyaltyCustomerView,
  ReceiptItemView,
  SaleHistoryView,
  SaleReceiptView,
  ServiceTypeId,
  StockMovementView,
  TableView,
  VoidSaleInput,
  VoidSaleResultData,
} from './shared/action-types';
export { fail, ok } from './shared/action-types';
export type {
  CashRepository,
  CashSessionCloseData,
  CashSessionRow,
  CashTransaction,
} from './features/cash/repository';
export type {
  StockMovementRow,
  StockRepository,
} from './features/stock/repository';
export {
  createProduct,
  restockProduct,
  updateProduct,
} from './actions/product-actions';
export { closeCashSession, openCashSession } from './actions/cash-actions';
export { getStockHistory } from './features/stock/use-cases';
export { getLoyalty } from './features/loyalty/use-cases';
export type {
  LoyaltyCustomerRow,
  LoyaltyRepository,
} from './features/loyalty/repository';
export { processCheckout, voidSale } from './actions/pos-actions';
export { exportSalesCsv } from './actions/report-actions';
export { createTable, getTables } from './actions/table-actions';
export { getDeliveryQueue, setDeliveryStatus } from './actions/delivery-actions';
export { getSaleReceipt, getSalesHistory } from './actions/sales-actions';
export { getDailyDashboard } from './queries/dashboard-queries';
export type {
  DashboardData,
  DashboardSale,
  DashboardSaleItem,
  PaymentBreakdown,
} from './queries/dashboard-queries';
export { getPosCatalog } from './queries/pos-queries';
export type { PosCatalog, PosCatalogProduct } from './queries/pos-queries';
