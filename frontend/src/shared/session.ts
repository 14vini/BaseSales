import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sessionCookieName, verifySession } from '@basesales/backend';

/** Function to read the current session. */
export async function getSession() {
  const cookieStore = await cookies();
  return verifySession(cookieStore.get(sessionCookieName())?.value);
}

/** Function to require a signed-in operator. */
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect('/login');
  return session;
}

/** Function to require an admin operator. */
export async function requireAdmin() {
  const session = await requireSession();
  if (session.role !== 'ADMIN') redirect('/pos');
  return session;
}
