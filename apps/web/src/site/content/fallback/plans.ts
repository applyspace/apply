import type { PricingPlan } from '../types';

/** Prices in US dollars (founder, 8 Dec 2026). Caps match the database: supabase/migrations (enforce_application_cap, enforce_plan_limits). */
const core = [
  'Application tracking',
  'Interview preparation',
  'Resume enhancer',
  'Cover letter assistant',
  'Job alerts',
  'Application autofill',
  'AI connections',
];

export const plans: PricingPlan[] = [
  {
    key: 'free',
    name: 'Free',
    tagline: 'Everything you need to start your search.',
    priceMonthly: 0,
    priceQuarterly: 0,
    currency: 'USD',
    priceVisible: true,
    caps: { applications: 15, searchProfiles: 1, interviewTemplates: 1 },
    features: core,
    ctaLabel: 'Start with Free',
    order: 1,
  },
  {
    key: 'plus',
    name: 'Plus',
    tagline: 'More room, sharper search.',
    priceMonthly: 0.99,
    // Quarterly about 16% under 3 monthly payments: proposal, to confirm by the founder (8 Dec 2026).
    priceQuarterly: 2.49,
    currency: 'USD',
    priceVisible: true,
    caps: { applications: 99, searchProfiles: 3, interviewTemplates: 3 },
    intro: 'Everything in Free, plus…',
    features: ['Advanced search filters', 'Company insights', 'Network connections', 'Reply tracking', 'Interview calendar sync'],
    ctaLabel: 'Start with Plus',
    order: 2,
  },
  {
    key: 'max',
    name: 'Max',
    tagline: 'No limits on anything.',
    priceMonthly: 3.99,
    priceQuarterly: 9.99,
    currency: 'USD',
    priceVisible: true,
    caps: { applications: null, searchProfiles: null, interviewTemplates: null },
    intro: 'Everything in Plus, plus…',
    features: ['Shareable progress page', 'Custom job offers source'],
    ctaLabel: 'Start with Max',
    order: 3,
  },
];
