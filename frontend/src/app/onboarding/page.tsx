import type { Metadata } from 'next';
import { brandConfig } from '@basesales/backend';
import Onboarding from '@/features/onboarding/components/onboarding';

export const metadata: Metadata = {
  title: `Welcome · ${brandConfig.storeName}`,
};

export default function OnboardingPage() {
  return (
    <Onboarding
      logoText={brandConfig.logoText}
      storeName={brandConfig.storeName}
    />
  );
}
