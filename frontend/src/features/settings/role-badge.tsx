import type { OperatorRoleId } from '@basesales/backend';
import Badge from '@/shared/ui/Badge';

export default function RoleBadge({ role }: { role: OperatorRoleId }) {
  return <Badge tone="neutral">{role === 'ADMIN' ? 'Admin' : 'Cashier'}</Badge>;
}
