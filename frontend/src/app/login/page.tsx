import type { CSSProperties } from 'react';
import { Hazeglow } from 'hazeglow';
import { brandConfig } from '@basesales/backend';
import LoginForm from '@/features/auth/components/login-form';
import { halftoneGradient } from '@/shared/ui/halftone-config';
import TextCarousel from './text-carousel';
import './login.css';

async function onUnsupported() {
  'use server';
  // The CSS gradient behind the canvas remains visible.
}

const presentationLines = [
  'Fresh bread.',
  'Warm coffee.',
  'Every morning.',
  brandConfig.logoText,
];

export default function LoginPage() {
  const initial = brandConfig.logoText.charAt(0);

  return (
    <main className="login-light login-stage relative min-h-screen w-full overflow-x-hidden">
      <div
        aria-hidden="true"
        className="login-fallback pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <Hazeglow
          config={halftoneGradient}
          onUnsupported={onUnsupported}
          style={{ mixBlendMode: 'screen' }}
        />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-16 px-6 py-16 sm:px-10 lg:flex-row lg:items-center lg:gap-24 lg:px-12 lg:py-20">
        <section className="login-presentation w-full max-w-xl">
          <div className="login-reveal login-lockup flex items-center gap-4">
            <span aria-hidden="true" className="login-monogram grid place-items-center">
              {initial}
            </span>
            <span className="login-brand">{brandConfig.logoText}</span>
          </div>

          <div
            aria-hidden="true"
            className="login-reveal login-rule"
            style={{ '--delay': '180ms' } as CSSProperties}
          />

          <div
            className="login-reveal mt-10 sm:mt-12"
            style={{ '--delay': '320ms' } as CSSProperties}
          >
            <TextCarousel lines={presentationLines} />
          </div>

          <p
            className="login-reveal login-tagline"
            style={{ '--delay': '560ms' } as CSSProperties}
          >
            {brandConfig.tagline}
          </p>
        </section>

        <div className="w-full max-w-md lg:ml-auto">
          <section className="login-card login-enter px-7 py-10 sm:px-10 sm:py-12">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="login-card-mark grid place-items-center bg-ink text-surface"
              >
                {initial}
              </span>
              <span className="login-card-brand">{brandConfig.logoText}</span>
            </div>

            <h1 className="login-title">Welcome back</h1>
            <p className="login-subtitle">Sign in to continue to your store.</p>

            <div className="mt-9">
              <LoginForm />
            </div>

            <p className="login-card-footer">
              {brandConfig.storeName} · {brandConfig.tagline}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
