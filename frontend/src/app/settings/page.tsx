import { brandConfig } from '@basesales/backend';
import SettingsOverview from '@/features/settings/settings-overview';
import AppShell from '@/shared/ui/AppShell';
import { requireAdmin } from '@/shared/session';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const session = await requireAdmin();

  return (
    <AppShell active="settings" title={brandConfig.storeName}>
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <p className="text-micro text-ink-soft">{brandConfig.storeName}</p>
            <h1 className="text-title text-ink sm:text-display">Settings</h1>
            <p className="text-caption text-ink-soft">
              White-label store configuration, read-only.
            </p>
          </div>
        </header>

        <SettingsOverview operatorName={session.subject} role={session.role} />
      </div>
    </AppShell>
  );
}
