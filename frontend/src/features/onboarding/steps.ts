export type FeatureIconName =
  | 'spark'
  | 'bolt'
  | 'lock'
  | 'users'
  | 'box'
  | 'alert'
  | 'sliders'
  | 'chart'
  | 'bulb'
  | 'chat'
  | 'rocket'
  | 'layers';

export type Feature = {
  icon: FeatureIconName;
  title: string;
  body: string;
};

export type OnboardingStep = {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  lede: string;
  features: Feature[];
};

export const steps: OnboardingStep[] = [
  {
    id: 'welcome',
    label: 'Welcome',
    eyebrow: 'Welcome to BaseSales',
    title: 'A calmer way to run the counter.',
    lede: 'Everything you need to sell, stock and see your day — in one quiet, focused space.',
    features: [
      {
        icon: 'bolt',
        title: 'Made for the rush',
        body: 'Fast tools that stay out of the way when the morning gets busy.',
      },
      {
        icon: 'sliders',
        title: 'Yours to shape',
        body: 'Store name, currency, categories and payments you set once and forget.',
      },
      {
        icon: 'chart',
        title: 'Clear by design',
        body: 'A simple view of what sold and what needs your attention.',
      },
    ],
  },
  {
    id: 'sell',
    label: 'Sell',
    eyebrow: 'Sell',
    title: 'Ring up a sale in seconds.',
    lede: 'Category tabs, instant search and the current sale always within reach.',
    features: [
      {
        icon: 'bolt',
        title: 'Point of sale',
        body: 'Browse by category or search, with payment and the running total always on screen.',
      },
      {
        icon: 'lock',
        title: 'Exact, atomic checkout',
        body: 'Prices are recalculated on the server and the whole sale is saved in one step.',
      },
      {
        icon: 'users',
        title: 'Operator accounts',
        body: 'Give every person on your team their own sign-in.',
      },
    ],
  },
  {
    id: 'manage',
    label: 'Manage',
    eyebrow: 'Manage',
    title: 'Know your shelves.',
    lede: 'A catalog that tells you what is moving and what is running low.',
    features: [
      {
        icon: 'box',
        title: 'Product catalog',
        body: 'Optional images, prices and stock on tidy cards, ready to update in a moment.',
      },
      {
        icon: 'alert',
        title: 'Low-stock alerts',
        body: 'Spot what is running out and restock before it matters.',
      },
      {
        icon: 'sliders',
        title: 'White-label config',
        body: 'One place for store name, currency, categories and payment methods.',
      },
    ],
  },
  {
    id: 'decide',
    label: 'Decide',
    eyebrow: 'Decide',
    title: 'See the day clearly.',
    lede: 'A daily dashboard and a few smart ideas to help you plan tomorrow.',
    features: [
      {
        icon: 'chart',
        title: 'Daily dashboard',
        body: 'Revenue, payment breakdown and recent sales, ready when you close up.',
      },
      {
        icon: 'bulb',
        title: 'Ideas from AI',
        body: 'Production forecasts, anomalies, smart combos and an end-of-day briefing.',
      },
      {
        icon: 'chat',
        title: 'Ask in plain words',
        body: 'A conversational dashboard, voice quick-add and near-expiry pricing tips.',
      },
    ],
  },
  {
    id: 'next',
    label: 'What’s next',
    eyebrow: 'What’s next',
    title: 'Good today. Better soon.',
    lede: 'The foundations are here. More thoughtful tools are on the way.',
    features: [
      {
        icon: 'rocket',
        title: 'Coming soon',
        body: 'Offline mode, barcode scanning, cash drawer, receipts, returns and stock history.',
      },
      {
        icon: 'layers',
        title: 'More on the way',
        body: 'Variants, modifiers, loyalty, order-ahead, shortcuts, CSV export and dark mode.',
      },
      {
        icon: 'spark',
        title: 'A daily goal',
        body: 'Set a target and watch progress, with a little help from AI along the way.',
      },
    ],
  },
];
