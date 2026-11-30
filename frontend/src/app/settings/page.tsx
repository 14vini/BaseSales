import { redirect } from 'next/navigation';
import { findOperatorByEmail } from '@basesales/backend';
import PageFrame from '@/features/settings/page-frame';
import SettingsOverview from '@/features/settings/settings-overview';
import { getSession, requireAdmin } from '@/shared/session';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  await requireAdmin();
  const session = await getSession();
  if (!session) redirect('/login');

  const operator = await findOperatorByEmail(session.subject);
  const operatorName = operator?.name ?? session.subject;

  return (
    <PageFrame
      active="settings"
      role={session.role}
      operatorName={operatorName}
      title="Settings"
      subtitle="White-label store configuration, read-only."
    >
      <SettingsOverview operatorName={operatorName} role={session.role} />
    </PageFrame>
  );
}
