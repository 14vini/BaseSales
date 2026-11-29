'use client';

import { useState, useTransition, type FormEvent } from 'react';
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
    'w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600';

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm">
        Username
        <input name="username" className={`mt-1 ${inputClass}`} required autoComplete="username" />
      </label>
      <label className="block text-sm">
        Password
        <input
          name="password"
          type="password"
          className={`mt-1 ${inputClass}`}
          required
          autoComplete="current-password"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
      >
        {isPending ? 'Signing in…' : 'Sign in'}
      </button>
      {message && <p className="text-sm text-red-600">{message}</p>}
    </form>
  );
}
