'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Button from '@/shared/ui/Button';
import { steps } from '../steps';
import FeatureIcon from './FeatureIcon';
import './onboarding.css';

type OnboardingProps = {
  logoText: string;
  storeName: string;
};

export default function Onboarding({ logoText, storeName }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const last = steps.length - 1;

  const goTo = useCallback(
    (index: number) => setStep(Math.min(last, Math.max(0, index))),
    [last],
  );
  const next = useCallback(() => goTo(step + 1), [goTo, step]);
  const prev = useCallback(() => goTo(step - 1), [goTo, step]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setStep((current) => Math.min(last, current + 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setStep((current) => Math.max(0, current - 1));
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [last]);

  return (
    <main className="app-canvas onboarding relative min-h-screen w-full overflow-x-hidden font-ui text-ink">
      <div aria-hidden="true" className="onboarding-glow" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-10 sm:px-10 sm:py-14">
        <header className="onboarding-enter flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center rounded-field bg-ink text-sm font-semibold text-white"
            >
              {logoText.charAt(0)}
            </span>
            <span className="onboarding-wordmark text-2xl sm:text-3xl">{logoText}</span>
          </div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft tabular-nums sm:text-sm">
            {String(step + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
          </span>
        </header>

        <section className="onboarding-stage relative my-auto py-12 sm:py-16" aria-label="Product tour">
          {steps.map((item, index) => {
            const active = index === step;
            return (
              <div
                key={item.id}
                aria-hidden={!active}
                className={`onboarding-step ${active ? 'is-active' : ''}`}
              >
                <p className="onboarding-eyebrow">{item.eyebrow}</p>
                <h1 className="onboarding-title mt-4 max-w-3xl">{item.title}</h1>
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
                  {item.lede}
                </p>
                <ul className="mt-9 grid gap-x-10 sm:grid-cols-2">
                  {item.features.map((feature) => (
                    <li
                      key={feature.title}
                      className="onboarding-feature flex items-start gap-4 border-t border-line py-5"
                    >
                      <span className="onboarding-feature-icon grid h-10 w-10 shrink-0 place-items-center rounded-field border border-line bg-surface text-ink">
                        <FeatureIcon name={feature.icon} />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-ink sm:text-base">
                          {feature.title}
                        </h2>
                        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft sm:text-sm">
                          {feature.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
                {index === last && (
                  <div className="mt-10 flex flex-wrap items-center gap-4">
                    <Link
                      href="/dashboard"
                      tabIndex={active ? 0 : -1}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
                    >
                      Open the dashboard <span aria-hidden="true">→</span>
                    </Link>
                    <span className="text-xs text-ink-soft">{storeName}</span>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        <footer className="onboarding-enter flex items-center justify-between gap-3 border-t border-line pt-6">
          <Button variant="ghost" size="sm" onClick={prev} disabled={step === 0}>
            <span aria-hidden="true">←</span> Back
          </Button>
          <div className="flex items-center gap-2" role="group" aria-label="Choose a step">
            {steps.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Step ${index + 1}: ${item.label}`}
                aria-current={index === step ? 'step' : undefined}
                className={`h-2 rounded-full transition-all duration-500 ${
                  index === step ? 'w-7 bg-ink' : 'w-2 bg-line hover:bg-ink-soft'
                }`}
              />
            ))}
          </div>
          {step < last ? (
            <Button size="sm" onClick={next}>
              Next <span aria-hidden="true">→</span>
            </Button>
          ) : (
            <Link
              href="/pos"
              className="inline-flex items-center gap-2 rounded-field bg-ink px-4 py-2 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-ink/90"
            >
              Start selling <span aria-hidden="true">→</span>
            </Link>
          )}
        </footer>

        <p className="onboarding-enter mt-4 text-center text-[11px] text-ink-soft">
          Use ← → to move between steps
        </p>
      </div>
    </main>
  );
}
