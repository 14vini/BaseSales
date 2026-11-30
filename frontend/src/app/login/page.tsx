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
  return (
    <main className="relative min-h-screen w-full overflow-x-hidden">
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

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-12 px-6 py-14 sm:px-8 lg:flex-row lg:items-center lg:gap-16 lg:px-12">
        <section className="login-presentation w-full max-w-xl text-white">
          <div className="login-reveal flex items-center gap-3">
            <span
              aria-hidden="true"
              className="login-wordmark grid h-10 w-10 place-items-center rounded-full bg-white/15 text-xl ring-1 ring-white/30"
            >
              {brandConfig.logoText.charAt(0)}
            </span>
            <span className="login-wordmark text-3xl tracking-wide sm:text-4xl">
              {brandConfig.logoText}
            </span>
          </div>

          <div className="login-reveal mt-14 sm:mt-20" style={{ '--delay': '250ms' } as CSSProperties}>
            <TextCarousel lines={presentationLines} />
          </div>

          <p
            className="login-reveal mt-10 max-w-sm text-sm text-white/85 sm:text-base"
            style={{ '--delay': '500ms' } as CSSProperties}
          >
            {brandConfig.tagline}
          </p>
        </section>

        <div className="w-full max-w-md lg:ml-auto">
          <section className="login-enter rounded-[1.75rem] bg-white px-7 py-10 shadow-[0_30px_70px_-25px_rgba(12,40,85,0.45)] sm:px-10 sm:py-12">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="grid h-6 w-6 place-items-center rounded-md bg-emerald-600 text-[0.7rem] font-bold text-white"
              >
                {brandConfig.logoText.charAt(0)}
              </span>
              <span className="wordmark text-base text-slate-800">
                {brandConfig.logoText}
              </span>
            </div>

            <h1 className="wordmark mt-9 text-3xl tracking-tight text-slate-900 sm:text-4xl">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Sign in to continue to your store.
            </p>

            <div className="mt-8">
              <LoginForm />
            </div>

            <p className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
              {brandConfig.tagline} · {brandConfig.storeName}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
