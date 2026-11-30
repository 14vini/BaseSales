'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { login } from '@/app/actions';

type SubmitState = 'idle' | 'sending' | 'sent';

export default function LoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<SubmitState>('idle');
  const [isPending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setMessage('');
    setStatus('sending');
    startTransition(async () => {
      const result = await login(data);
      if (result.ok) {
        setStatus('sent');
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, 460));
        }
        router.push('/');
        router.refresh();
      } else {
        setStatus('idle');
        setMessage(result.error);
      }
    });
  }

  const busy = isPending || status !== 'idle';
  const sent = status === 'sent';

  return (
    <div>
      <form onSubmit={submit} className="login-form">
        <label className="login-label">
          <span>Username</span>
          <input
            name="username"
            className="login-field"
            required
            autoComplete="username"
            autoFocus
            disabled={busy}
          />
        </label>

        <label className="login-label">
          <span>Password</span>
          <input
            name="password"
            type="password"
            className="login-field"
            required
            autoComplete="current-password"
            disabled={busy}
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          data-state={status}
          className="login-submit"
        >
          {sent ? (
            <svg className="login-submit-check" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12.5l5 5L20 6.5" />
            </svg>
          ) : isPending ? (
            <span aria-hidden="true" className="login-spinner" />
          ) : null}
          <span className="login-submit-label">
            {sent ? 'Signed in' : isPending ? 'Signing in…' : 'Sign in'}
          </span>
        </button>

        {message && (
          <p role="alert" aria-live="polite" className="login-alert">
            {message}
          </p>
        )}
      </form>

      <p className="login-signup">
        Need an account?{' '}
        <Link href="/signup" className="login-signup-link">
          Sign up
        </Link>
      </p>
    </div>
  );
}
