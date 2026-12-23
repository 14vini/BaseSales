import type { ReactNode } from 'react';
import {
  brandConfig,
  formatCents,
  type OperatorRoleId,
} from '@basesales/backend';
import Panel from '@/shared/ui/Panel';
import Row from '@/shared/ui/Row';
import RoleBadge from './role-badge';

function ConfigRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Row className="min-h-0! justify-between gap-4 py-2.5!">
      <dt className="min-w-0 shrink-0 text-caption text-ink-soft">{label}</dt>
      <dd className="min-w-0 break-words text-right text-body text-ink">{value}</dd>
    </Row>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Panel className="min-w-0">
      <h2 className="mb-1 text-caption font-semibold text-ink-soft">{title}</h2>
      <dl className="-mx-4 [&>div:last-child]:border-b-0">{children}</dl>
    </Panel>
  );
}

export default function SettingsOverview({
  operatorName,
  role,
}: {
  operatorName: string;
  role: OperatorRoleId;
}) {
  const currencyFormat = brandConfig.currency.formats[brandConfig.currency.active];

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <p className="text-caption text-ink-soft">
        Read-only values from{' '}
        <code className="font-mono font-semibold text-ink">brand-config.ts</code> in the
        backend package; update the config in code to change them.
      </p>

      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2">
        <Panel className="min-w-0">
          <h2 className="mb-2 text-caption font-semibold text-ink-soft">Operator</h2>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <span
              aria-hidden="true"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-soft text-caption font-semibold text-ink-soft"
            >
              {operatorName.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body-strong text-ink">
                {operatorName}
              </span>
              <span className="block text-caption text-ink-soft">Signed in</span>
            </span>
            <RoleBadge role={role} />
          </div>
        </Panel>

        <Section title="Brand">
          <ConfigRow label="Store name" value={brandConfig.storeName} />
          <ConfigRow label="Logo text" value={brandConfig.logoText} />
          <ConfigRow label="Tagline" value={brandConfig.tagline} />
        </Section>

        <Section title="Locale & currency">
          <ConfigRow label="Locale" value={brandConfig.locale} />
          <ConfigRow label="Currency" value={brandConfig.currency.active} />
          <ConfigRow
            label="Currency format"
            value={`${currencyFormat.locale} · ${currencyFormat.currency}`}
          />
        </Section>

        <Section title="Catalog & checkout">
          <ConfigRow
            label="Categories"
            value={brandConfig.categories.map((category) => category.label).join(', ')}
          />
          <ConfigRow
            label="Payment methods"
            value={brandConfig.paymentMethods.map((method) => method.label).join(', ')}
          />
        </Section>

        <Section title="Targets & contact">
          <ConfigRow label="Daily goal" value={formatCents(brandConfig.dailyGoalCents)} />
          <ConfigRow
            label="WhatsApp number"
            value={brandConfig.whatsappNumber || 'Not set'}
          />
        </Section>
      </div>
    </div>
  );
}
