import { timingSafeEqual } from 'node:crypto';

const SESSION_COOKIE = 'basesales_session';
const SESSION_HOURS = 12;

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is not set.');
  return secret;
}

function base64url(input: string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64url(input: string): string {
  return Buffer.from(input.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString(
    'utf8',
  );
}

async function sign(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(getSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(value),
  );
  return base64url(String.fromCharCode(...new Uint8Array(signature)));
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Function to return the session cookie name. */
export function sessionCookieName(): string {
  return SESSION_COOKIE;
}

/** Function to create a signed session token. */
export async function createSession(subject: string): Promise<string> {
  const payload = base64url(
    JSON.stringify({
      sub: subject,
      exp: Date.now() + SESSION_HOURS * 60 * 60 * 1000,
    }),
  );
  return `${payload}.${await sign(payload)}`;
}

/** Function to verify a signed session token. */
export async function verifySession(
  token: string | undefined,
): Promise<{ subject: string } | null> {
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  if (!safeEqual(signature, await sign(payload))) return null;

  try {
    const parsed = JSON.parse(fromBase64url(payload)) as { sub?: string; exp?: number };
    if (!parsed.sub || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return { subject: parsed.sub };
  } catch {
    return null;
  }
}

/** Function to check operator credentials. */
export function checkCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.STORE_USERNAME;
  const expectedPassword = process.env.STORE_PASSWORD;
  if (!expectedUser || !expectedPassword) {
    throw new Error('STORE_USERNAME / STORE_PASSWORD are not set.');
  }
  return safeEqual(username, expectedUser) && safeEqual(password, expectedPassword);
}
