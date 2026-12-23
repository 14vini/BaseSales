'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { login } from '@/app/actions';
import Button from '@/shared/ui/Button';
import Input from '@/shared/ui/Input';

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
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Input
          label="Username"
          name="username"
          required
          autoComplete="username"
          autoFocus
          disabled={busy}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          disabled={busy}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={busy}
          loading={isPending && !sent}
          className={`mt-1 w-full ${
            sent
              ? 'disabled:border-brand! disabled:bg-brand! disabled:text-on-brand!'
              : ''
          }`}
        >
          {sent ? (
            <>
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 12.5l5 5L20 6.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Signed in
            </>
          ) : isPending ? (
            'Signing in…'
          ) : (
            'Sign in'
          )}
        </Button>

        {message && (
          <p
            role="alert"
            aria-live="polite"
            className="rounded-field bg-danger-soft px-3 py-2 text-caption text-danger"
          >
            {message}
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-caption text-ink-soft">
        Need an account?{' '}
        <Link
          href="/signup"
          className="font-semibold text-ink underline underline-offset-2 transition-colors hover:text-brand-ink motion-reduce:transition-none"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
