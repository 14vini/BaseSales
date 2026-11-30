'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  checkCredentials,
  closeCashSession as runCloseCashSession,
  countOperators,
  createOperator,
  createProduct as runCreateProduct,
  createSession,
  createTable as runCreateTable,
  exportSalesCsv as runExportSalesCsv,
  findOperatorByEmail,
  getDailyDashboard as runGetDailyDashboard,
  getDeliveryQueue as runGetDeliveryQueue,
  getLoyalty as runGetLoyalty,
  getSaleReceipt as runGetSaleReceipt,
  getSalesHistory as runGetSalesHistory,
  getStockHistory as runGetStockHistory,
  getTables as runGetTables,
  openCashSession as runOpenCashSession,
  processCheckout as runCheckout,
  readString,
  restockProduct as runRestockProduct,
  sessionCookieName,
  setDeliveryStatus as runSetDeliveryStatus,
  updateProduct as runUpdateProduct,
  verifyPassword,
  voidSale as runVoidSale,
  type ActionResult,
  type CashSessionResultData,
  type CheckoutInput,
  type CheckoutResultData,
  type DashboardSale,
  type DeliveryOrderView,
  type DeliveryStatusView,
  type LoyaltyCustomerView,
  type OperatorRoleId,
  type SaleHistoryView,
  type SaleReceiptView,
  type StockMovementView,
  type TableView,
  type VoidSaleInput,
  type VoidSaleResultData,
} from '@basesales/backend';
import { getSession } from '@/shared/session';

/** Server Actions for the store UI. */
function revalidateStorePaths() {
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/pos');
  revalidatePath('/dashboard');
}

async function signedIn(): Promise<boolean> {
  return (await getSession()) !== null;
}

async function adminOnly(): Promise<boolean> {
  return (await getSession())?.role === 'ADMIN';
}

async function startSession(subject: string, role: OperatorRoleId): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName(), await createSession(subject, role), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
  revalidatePath('/');
}

export async function login(formData: FormData): Promise<ActionResult<undefined>> {
  const username = readString(formData, 'username');
  const password = readString(formData, 'password');
  const operator = await findOperatorByEmail(username.toLowerCase());
  let subject: string | null = null;
  let role: OperatorRoleId = 'CASHIER';

  if (operator) {
    if (await verifyPassword(password, operator.passwordHash)) {
      subject = operator.email;
      role = operator.role;
    }
  } else if ((await countOperators()) === 0 && checkCredentials(username, password)) {
    subject = username;
    role = 'ADMIN';
  }

  if (!subject) {
    return { ok: false, error: 'Invalid username or password.' };
  }

  await startSession(subject, role);
  return { ok: true, data: undefined };
}

export async function signup(formData: FormData): Promise<ActionResult<undefined>> {
  const name = readString(formData, 'name');
  const email = readString(formData, 'email').toLowerCase();
  const password = readString(formData, 'password');
  const confirm = readString(formData, 'confirm');

  if (!name || name.length > 80) {
    return { ok: false, error: 'Enter your name.' };
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }
  if (password !== confirm) {
    return { ok: false, error: 'Passwords do not match.' };
  }
  if (await findOperatorByEmail(email)) {
    return { ok: false, error: 'An account with that email already exists.' };
  }

  const operator = await createOperator({ name, email, password });
  await startSession(operator.email, operator.role);
  return { ok: true, data: undefined };
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookieName());
  revalidatePath('/');
  redirect('/login');
}

export async function createProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  const result = await runCreateProduct(formData);
  if (result.ok) revalidateStorePaths();
  return result;
}

export async function updateProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  const result = await runUpdateProduct(formData);
  if (result.ok) revalidateStorePaths();
  return result;
}

export async function restockProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string; stockQty: number }>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  const result = await runRestockProduct(formData);
  if (result.ok) revalidateStorePaths();
  return result;
}

export async function processCheckout(
  input: CheckoutInput,
): Promise<ActionResult<CheckoutResultData>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  const result = await runCheckout(input);
  if (result.ok) revalidateStorePaths();
  return result;
}

export async function exportSales(): Promise<ActionResult<string>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  try {
    const csv = await runExportSalesCsv();
    return { ok: true, data: csv };
  } catch {
    return { ok: false, error: 'Could not export sales.' };
  }
}

export async function voidSale(
  input: VoidSaleInput,
): Promise<ActionResult<VoidSaleResultData>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  const result = await runVoidSale(input);
  if (result.ok) revalidateStorePaths();
  return result;
}

export async function openCashSession(
  openingCents: number,
): Promise<ActionResult<CashSessionResultData>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  const result = await runOpenCashSession(openingCents);
  if (result.ok) revalidateStorePaths();
  return result;
}

export async function closeCashSession(
  closingCents: number,
): Promise<ActionResult<CashSessionResultData>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  const result = await runCloseCashSession(closingCents);
  if (result.ok) revalidateStorePaths();
  return result;
}

export async function getStockHistory(
  limit = 20,
): Promise<ActionResult<StockMovementView[]>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  return { ok: true, data: await runGetStockHistory(limit) };
}

export async function getLoyalty(
  limit = 10,
): Promise<ActionResult<LoyaltyCustomerView[]>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  try {
    return { ok: true, data: await runGetLoyalty(limit) };
  } catch {
    return { ok: false, error: 'Could not load loyalty customers.' };
  }
}

export async function getRecentSales(): Promise<ActionResult<DashboardSale[]>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  try {
    const data = await runGetDailyDashboard();
    const sales = [...data.recentSales]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 10);
    return { ok: true, data: sales };
  } catch {
    return { ok: false, error: 'Could not load recent sales.' };
  }
}

export async function getTables(): Promise<ActionResult<TableView[]>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  return runGetTables();
}

export async function createTable(
  number: number | string,
  label: string,
): Promise<ActionResult<{ id: string }>> {
  if (!(await adminOnly())) return { ok: false, error: 'Admin access required.' };
  const result = await runCreateTable(number, label);
  if (result.ok) revalidateStorePaths();
  return result;
}

export async function getDeliveryQueue(): Promise<ActionResult<DeliveryOrderView[]>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  return runGetDeliveryQueue();
}

export async function setDeliveryStatus(
  saleId: string,
  status: string,
): Promise<ActionResult<DeliveryStatusView>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  const result = await runSetDeliveryStatus(saleId, status);
  if (result.ok) revalidateStorePaths();
  return result;
}

export async function getSalesHistory(
  limit = 50,
): Promise<ActionResult<SaleHistoryView[]>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  return runGetSalesHistory(limit);
}

export async function getSaleReceipt(
  saleId: string,
): Promise<ActionResult<SaleReceiptView>> {
  if (!(await signedIn())) return { ok: false, error: 'Please sign in.' };
  return runGetSaleReceipt(saleId);
}
