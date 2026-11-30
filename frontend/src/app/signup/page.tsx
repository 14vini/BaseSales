import Link from 'next/link';
import { brandConfig } from '@basesales/backend';
import SignupForm from '@/features/auth/components/signup-form';

export const metadata = {
  title: 'Create account',
};

export default function SignupPage() {
  return (
    <main className="app-canvas flex min-h-screen items-center justify-center px-6 py-12 sm:px-8">
      <section className="w-full max-w-md rounded-card bg-surface p-8 shadow-card ring-1 ring-line sm:p-10">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="wordmark grid h-7 w-7 place-items-center rounded-md bg-accent text-sm text-surface"
          >
            {brandConfig.logoText.charAt(0)}
          </span>
          <span className="wordmark text-base text-ink">{brandConfig.logoText}</span>
        </div>

        <h1 className="wordmark mt-10 text-3xl tracking-tight text-ink sm:text-4xl">
          Create account
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          Set up your operator account to manage the store.
        </p>

        <div className="mt-8">
          <SignupForm />
        </div>

        <p className="mt-8 border-t border-line pt-6 text-center text-xs text-ink-soft">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-ink underline underline-offset-4 hover:text-ink-soft"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
