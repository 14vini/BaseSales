'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  checkCredentials,
  createSession,
  sessionCookieName,
} from '@basesales/backend/lib/auth';
import { processCheckout as runCheckout } from '@basesales/backend/actions/pos-actions';
import {
  createProduct as runCreateProduct,
  restockProduct as runRestockProduct,
  updateProduct as runUpdateProduct,
} from '@basesales/backend/actions/product-actions';
import type {
  ActionResult,
  CheckoutInput,
  CheckoutResultData,
} from '@basesales/backend/lib/action-types';
import { readString } from '@basesales/backend/lib/validation';
import { getSession } from '@/shared/session';

/** Server Actions for the store UI. */
function revalidateStorePaths() {
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/pos');
}

async function signedIn(): Promise<boolean> {
  return (await getSession()) !== null;
}

export async function login(formData: FormData): Promise<ActionResult<undefined>> {
  const username = readString(formData, 'username');
  const password = readString(formData, 'password');
  if (!checkCredentials(username, password)) {
    return { ok: false, error: 'Invalid username or password.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName(), await createSession(username), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
  revalidatePath('/');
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
