import { brandConfig } from '@basesales/backend';
import LoginForm from '@/features/auth/components/login-form';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-900/10 ring-1 ring-slate-200/80 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="login-mood flex min-h-60 flex-col justify-between p-7 sm:min-h-72 sm:p-10 lg:min-h-[36rem] lg:p-12">
          <div className="relative z-10 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 place-items-center rounded-xl bg-white/80 text-lg font-bold text-blue-700 shadow-sm ring-1 ring-white"
            >
              {brandConfig.logoText.charAt(0)}
            </span>
            <span className="text-sm font-medium text-slate-700">Operator sign in</span>
          </div>
          <div className="relative z-10">
            <h1 className="wordmark text-4xl leading-[1.05] text-slate-900 sm:text-5xl lg:text-7xl">
              {brandConfig.logoText}
            </h1>
            <p className="mt-4 max-w-sm text-base text-slate-700 sm:text-lg">
              {brandConfig.tagline}
            </p>
            <p className="mt-1 text-sm text-slate-600">{brandConfig.storeName}</p>
          </div>
        </section>

        <section className="login-card flex items-center justify-center bg-white px-6 py-12 sm:px-10 lg:px-12">
          <div className="w-full max-w-sm">
            <h2 className="wordmark text-2xl text-slate-900">Welcome back</h2>
            <p className="mt-2 text-sm text-slate-500">Sign in to continue to your store.</p>
            <div className="mt-8">
              <LoginForm />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
