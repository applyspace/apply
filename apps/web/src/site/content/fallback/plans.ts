import { PLANS } from '@apply/core/plans';
import type { PricingPlan } from '../types';

/**
 * The plans of /pricing: names, prices, limits and features come from @apply/core/plans, the one source shared with
 * the app's onboarding (design system, 8 Dec 2026). Only the website's own fields are added here.
 */
export const plans: PricingPlan[] = PLANS.map((p, i) => ({
  ...p,
  priceVisible: true,
  ctaLabel: `Start with ${p.name}`,
  order: i + 1,
}));
