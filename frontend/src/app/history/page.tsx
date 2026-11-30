import { redirect } from 'next/navigation';
import { findOperatorByEmail } from '@basesales/backend';
import SalesHistory from '@/features/history/sales-history';
import PageFrame from '@/features/settings/page-frame';
import { getSession, requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  await requireSession();
  const session = await getSession();
  if (!session) redirect('/login');

  const operator = await findOperatorByEmail(session.subject);
  const operatorName = operator?.name ?? session.subject;

  return (
    <PageFrame
      active="history"
      role={session.role}
      operatorName={operatorName}
      title="Sales history"
      subtitle="Recent sales and printable receipts."
    >
      <SalesHistory />
    </PageFrame>
  );
}
