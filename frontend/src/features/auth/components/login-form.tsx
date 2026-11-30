'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { login } from '@/app/actions';

export default function LoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await login(data);
      if (result.ok) {
        router.push('/');
        router.refresh();
      } else {
        setMessage(result.error);
      }
    });
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 shadow-sm transition duration-200 placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-ink focus:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/15 disabled:cursor-not-allowed disabled:opacity-60';

  return (
    <div>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Username
          <input
            name="username"
            className={inputClass}
            required
            autoComplete="username"
            autoFocus
            disabled={isPending}
          />
        </label>
        <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Password
          <input
            name="password"
            type="password"
            className={inputClass}
            required
            autoComplete="current-password"
            disabled={isPending}
          />
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-semibold tracking-wide text-white shadow-lg shadow-ink/20 transition duration-200 hover:bg-ink/90 hover:shadow-xl hover:shadow-ink/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ink/30 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 motion-reduce:transform-none"
        >
          {isPending && (
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white"
            />
          )}
          {isPending ? 'Signing in...' : 'Sign in'}
        </button>
        {message && (
          <p
            role="alert"
            aria-live="polite"
            className="login-alert rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200"
          >
            {message}
          </p>
        )}
      </form>
      <p className="mt-5 text-center text-xs text-slate-500">
        Need an account?{' '}
        <Link
          href="/signup"
          className="font-semibold text-ink underline underline-offset-2 transition duration-200 hover:text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 active:scale-95 motion-reduce:transform-none"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
