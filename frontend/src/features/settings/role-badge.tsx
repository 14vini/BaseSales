import type { OperatorRoleId } from '@basesales/backend';

export default function RoleBadge({ role }: { role: OperatorRoleId }) {
  const admin = role === 'ADMIN';

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
        admin
          ? 'bg-success text-on-success'
          : 'border border-line bg-surface text-ink-soft'
      }`}
    >
      {admin ? 'Admin' : 'Cashier'}
    </span>
  );
}
