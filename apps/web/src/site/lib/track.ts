/**
 * Website analytics events. Components call `track(...)` without loading posthog-js: the call is a DOM event that
 * SiteAnalytics (loaded after consent) turns into a PostHog capture. Without consent, nothing listens and nothing
 * is sent. The taxonomy is documented in docs/analytics-taxonomy.md.
 */
export interface SiteEvents {
  /** Monthly / Quarterly selector on /pricing. */
  pricing_period_changed: { period: 'monthly' | 'quarterly' };
  /** A FAQ answer opened. `question_index` counts from 1 in the list shown. */
  faq_opened: { question: string; question_index: number };
  /** The alpha form was accepted by Loops. The email itself is never sent to PostHog. */
  alpha_joined: { placement: 'hero' | 'closing' };
}

export const SITE_TRACK_EVENT = 'apply:site-track';

export type SiteTrackDetail = { [E in keyof SiteEvents]: { event: E; properties: SiteEvents[E] } }[keyof SiteEvents];

export function track<E extends keyof SiteEvents>(event: E, properties: SiteEvents[E]) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<SiteTrackDetail>(SITE_TRACK_EVENT, { detail: { event, properties } as SiteTrackDetail }));
}
