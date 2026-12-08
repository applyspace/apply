/**
 * Apply plans: names, descriptions, prices and limits. One source for the website (/pricing) and the app (onboarding
 * plan step), so they can never disagree (design system, 8 Dec 2026).
 *
 * Prices in US dollars (founder, 8 Dec 2026), not purchasable yet. Caps match the database:
 * supabase/migrations (enforce_application_cap, enforce_plan_limits). null means unlimited.
 */

export type PlanKey = 'free' | 'plus' | 'max';

export type PlanCaps = { applications: number | null; searchProfiles: number | null; interviewTemplates: number | null };

export type Plan = {
  key: PlanKey;
  name: string;
  tagline: string;
  /** Price per month, billed monthly. */
  priceMonthly: number;
  /** Price for 3 months, billed quarterly. */
  priceQuarterly: number;
  currency: 'USD';
  caps: PlanCaps;
  /** Line above the features of a paid plan ("Everything in Free, plus…"). */
  intro?: string;
  features: string[];
};

/** Features every plan has, in the order of a job search. */
export const CORE_PLAN_FEATURES = [
  'Application tracking',
  'Interview preparation',
  'Resume enhancer',
  'Cover letter assistant',
  'Job alerts',
  'Application autofill',
  'AI connections',
];

export const PLANS: Plan[] = [
  {
    key: 'free',
    name: 'Free',
    tagline: 'Everything you need to start your search.',
    priceMonthly: 0,
    priceQuarterly: 0,
    currency: 'USD',
    caps: { applications: 15, searchProfiles: 1, interviewTemplates: 1 },
    features: CORE_PLAN_FEATURES,
  },
  {
    key: 'plus',
    name: 'Plus',
    tagline: 'More room, sharper search.',
    priceMonthly: 0.99,
    // Quarterly about 16% under 3 monthly payments (founder confirmed, 8 Dec 2026).
    priceQuarterly: 2.49,
    currency: 'USD',
    caps: { applications: 99, searchProfiles: 3, interviewTemplates: 3 },
    intro: 'Everything in Free, plus…',
    features: ['Advanced search filters', 'Company insights', 'Network connections', 'Reply tracking', 'Interview calendar sync'],
  },
  {
    key: 'max',
    name: 'Max',
    tagline: 'No limits on anything.',
    priceMonthly: 3.99,
    priceQuarterly: 9.99,
    currency: 'USD',
    caps: { applications: null, searchProfiles: null, interviewTemplates: null },
    intro: 'Everything in Plus, plus…',
    features: ['Shareable progress page', 'Custom job offers source'],
  },
];

/** "$0" or "$0.99". */
export const formatPlanPrice = (n: number) => (n === 0 ? '$0' : `$${n.toFixed(2)}`);

/** A quarter's price per month, to the cent: prices are always shown per month, so quarterly shows the saving. */
export const quarterPerMonth = (quarter: number) => Math.round((quarter / 3) * 100) / 100;
