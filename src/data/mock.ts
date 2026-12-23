import type { BillingPeriod, Plan } from '@/types';

export const PRICING: Record<
  Plan,
  {
    id: Plan;
    name: string;
    tagline: string;
    highlighted?: boolean;
    badge?: string;
    prices: Record<BillingPeriod, { INR: number; USD: number }>;
    features: { label: string; included: boolean }[];
  }
> = {
  free: {
    id: 'free',
    name: 'Free',
    tagline: 'Get started, no card required.',
    prices: {
      '1m': { INR: 0, USD: 0 },
      '3m': { INR: 0, USD: 0 },
      '6m': { INR: 0, USD: 0 },
      '1y': { INR: 0, USD: 0 },
    },
    features: [
      { label: '3 document uploads / month', included: true },
      { label: 'Basic 1-page summaries', included: true },
      { label: 'Basic daily planner templates', included: true },
      { label: 'Max 10 questions per test', included: true },
      { label: 'Online MCQ & written tests', included: false },
      { label: 'Handwritten test evaluations', included: false },
      { label: 'Full AI planning engine', included: false },
      { label: 'Priority processing', included: false },
    ],
  },
  plus: {
    id: 'plus',
    name: 'Plus',
    tagline: 'For serious learners. Most popular.',
    highlighted: true,
    badge: 'Most Popular',
    prices: {
      '1m': { INR: 99, USD: 3.49 },
      '3m': { INR: 249, USD: 8.99 },
      '6m': { INR: 449, USD: 15.99 },
      '1y': { INR: 799, USD: 28.99 },
    },
    features: [
      { label: 'Unlimited document uploads', included: true },
      { label: 'All summary presets (length + depth)', included: true },
      { label: 'Unlimited test questions', included: true },
      { label: 'Online MCQ & written tests', included: true },
      { label: '10 handwritten evaluations / month', included: true },
      { label: 'Full AI planning engine', included: true },
      { label: 'Priority processing speed', included: false },
      { label: 'Dedicated AI execution assistant', included: false },
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    tagline: 'For power users who want it all.',
    badge: 'For Power Users',
    prices: {
      '1m': { INR: 129, USD: 4.49 },
      '3m': { INR: 299, USD: 10.99 },
      '6m': { INR: 549, USD: 19.99 },
      '1y': { INR: 999, USD: 35.99 },
    },
    features: [
      { label: 'Everything in Plus', included: true },
      { label: 'Dedicated 24/7 AI execution assistant', included: true },
      { label: 'Cross-document memory', included: true },
      { label: 'Priority processing speed', included: true },
      { label: 'Unlimited handwritten test scans', included: true },
      { label: 'Deep comparative analysis', included: true },
      { label: 'All summary & planning presets', included: true },
      { label: 'Early access to new engines', included: true },
    ],
  },
};

export const BILLING_LABELS: Record<BillingPeriod, string> = {
  '1m': '1 Month',
  '3m': '3 Months',
  '6m': '6 Months',
  '1y': '1 Year',
};
