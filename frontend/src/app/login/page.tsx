import { Hazeglow, type GradientConfig } from 'hazeglow';
import { brandConfig } from '@basesales/backend';
import LoginForm from '@/features/auth/components/login-form';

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
  speed: 0.75,
  loop: 0,
  hover: 0.18,
  hoverMode: 'pull',
  effect: 'halftone',
  effectSize: 10,
  effectAmount: 0.72,
};

async function onUnsupported() {
  'use server';
  // The CSS gradient behind the canvas remains visible.
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="login-backdrop pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <Hazeglow
          config={loginGradient}
          onUnsupported={onUnsupported}
          style={{ mixBlendMode: 'screen' }}
        />
      </div>

      <div className="login-card w-full max-w-md rounded-[1.75rem] bg-white px-7 py-10 shadow-[0_30px_70px_-25px_rgba(12,40,85,0.45)] ring-1 ring-white/70 sm:px-10 sm:py-12">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-600 text-xs font-bold text-white shadow-sm"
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
      </div>
    </main>
  );
}
