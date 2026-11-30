'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { signup } from '@/app/actions';

export default function SignupForm() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setMessage('');
    startTransition(async () => {
      const result = await signup(data);
      if (result.ok) {
        router.push('/');
        router.refresh();
      } else {
        setMessage(result.error);
      }
    });
  }

  const inputClass =
    'mt-1.5 w-full rounded-field border border-line bg-surface-soft px-4 py-3 text-sm text-ink shadow-sm transition duration-200 placeholder:text-ink-soft hover:border-ink-soft focus:border-ink focus:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/15 disabled:cursor-not-allowed disabled:opacity-60';
  const labelClass =
    'block text-xs font-semibold uppercase tracking-wide text-ink-soft';

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className={labelClass}>
        Name
        <input
          name="name"
          className={inputClass}
          required
          maxLength={80}
          autoComplete="name"
          autoFocus
          disabled={isPending}
        />
      </label>
      <label className={labelClass}>
        Email
        <input
          name="email"
          type="email"
          className={inputClass}
          required
          maxLength={254}
          autoComplete="email"
          disabled={isPending}
        />
      </label>
      <label className={labelClass}>
        Password
        <input
          name="password"
          type="password"
          className={inputClass}
          required
          minLength={8}
          autoComplete="new-password"
          disabled={isPending}
        />
      </label>
      <label className={labelClass}>
        Confirm password
        <input
          name="confirm"
          type="password"
          className={inputClass}
          required
          minLength={8}
          autoComplete="new-password"
          disabled={isPending}
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-3 text-sm font-semibold text-surface shadow-soft transition duration-200 hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
      >
        {isPending && (
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-surface/40 border-t-surface"
          />
        )}
        {isPending ? 'Creating account...' : 'Create account'}
      </button>
      {message && (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-field bg-accent-soft px-4 py-3 text-sm text-ink ring-1 ring-line"
        >
          {message}
        </p>
      )}
    </form>
  );
}
