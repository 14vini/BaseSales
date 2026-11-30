import type { CSSProperties } from 'react';
import { Hazeglow, type GradientConfig } from 'hazeglow';
import { brandConfig } from '@basesales/backend';
import LoginForm from '@/features/auth/components/login-form';
import TextCarousel from './text-carousel';
import './login.css';

const loginGradient: GradientConfig = {
  version: 1,
  seed: 7,
  shape: 'band',
  center: [0.5, 0.66],
  size: [1.3, 0.92],
  roundness: 0.85,
  softness: 0.58,
  rotation: 12,
  rampDirection: 1,
  angle: 90,
  warp: 0.45,
  warpScale: 0.9,
  palette: ['#ffffff', '#dceeff', '#a8d0fa', '#6aa4e0', '#4d86cf', '#2f62a8'],
  background: '#000000',
  mesh: [],
  grain: 0.06,
  motion: 'flow',
  speed: 0.95,
  loop: 0,
  hover: 0.3,
  hoverMode: 'pull',
  effect: 'halftone',
  effectSize: 10,
  effectAmount: 0.72,
};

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
          config={loginGradient}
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
