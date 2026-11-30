import { brandConfig } from '@basesales/backend/lib/brand-config';
import LoginForm from '@/features/auth/components/login-form';

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center p-6">
      <div className="w-full space-y-5 rounded-xl border bg-white p-7 shadow-sm">
        <div>
          <p className="text-sm text-slate-500">{brandConfig.storeName}</p>
          <h1 className="text-2xl font-semibold">Operator sign in</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
