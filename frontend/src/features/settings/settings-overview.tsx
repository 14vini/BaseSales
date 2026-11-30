import type { ReactNode } from 'react';
import {
  brandConfig,
  formatCents,
  type OperatorRoleId,
} from '@basesales/backend';
import RoleBadge from './role-badge';

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1 px-4 py-3 sm:grid-cols-[minmax(0,168px)_minmax(0,1fr)] sm:gap-4">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
        {label}
      </dt>
      <dd className="min-w-0 break-words text-[13px] font-medium text-ink">{value}</dd>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-tile border border-line bg-surface">
      <header className="border-b border-line px-4 py-2.5">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
          {title}
        </h2>
      </header>
      {children}
    </section>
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
      <p className="border-l-2 border-success pl-3 text-xs leading-relaxed text-ink-soft">
        These values come from{' '}
        <code className="font-mono font-semibold text-ink">brand-config.ts</code> in the
        backend package. They are read-only here — update the config in code.
      </p>

      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2">
        <Section title="Operator">
          <div className="flex min-w-0 flex-wrap items-center gap-3 px-4 py-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-success-soft text-xs font-bold text-success">
              {operatorName.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-ink">
                {operatorName}
              </span>
              <span className="block text-[11px] text-ink-soft">Signed in</span>
            </span>
            <RoleBadge role={role} />
          </div>
        </Section>

        <Section title="Brand">
          <dl className="divide-y divide-line">
            <Row label="Store name" value={brandConfig.storeName} />
            <Row label="Logo text" value={brandConfig.logoText} />
            <Row label="Tagline" value={brandConfig.tagline} />
          </dl>
        </Section>

        <Section title="Locale & currency">
          <dl className="divide-y divide-line">
            <Row label="Locale" value={brandConfig.locale} />
            <Row label="Currency" value={brandConfig.currency.active} />
            <Row
              label="Currency format"
              value={`${currencyFormat.locale} · ${currencyFormat.currency}`}
            />
          </dl>
        </Section>

        <Section title="Catalog & checkout">
          <dl className="divide-y divide-line">
            <Row
              label="Categories"
              value={brandConfig.categories.map((category) => category.label).join(', ')}
            />
            <Row
              label="Payment methods"
              value={brandConfig.paymentMethods.map((method) => method.label).join(', ')}
            />
          </dl>
        </Section>

        <Section title="Targets & contact">
          <dl className="divide-y divide-line">
            <Row label="Daily goal" value={formatCents(brandConfig.dailyGoalCents)} />
            <Row
              label="WhatsApp number"
              value={brandConfig.whatsappNumber || 'Not set'}
            />
          </dl>
        </Section>
      </div>
    </div>
  );
}
