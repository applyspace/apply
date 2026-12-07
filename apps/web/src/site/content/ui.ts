import type { Locale } from '@/site/lib/i18n';

/** Interface strings that are not CMS content. One object per locale. */
export type Ui = {
  signIn: string;
  startFree: string;
  menu: string;
  closeMenu: string;
  skipToContent: string;
  mainNav: string;
  footerNav: string;
  perMonth: string;
  perMonthLong: string;
  free: string;
  unlimited: string;
  applications: string;
  searchProfiles: string;
  interviewTemplates: string;
  searchProfile: string;
  interviewTemplate: string;
  application: string;
  planTag: Record<'free' | 'plus' | 'max', string>;
  readMore: string;
  readingTime: (min: number) => string;
  published: string;
  updated: string;
  by: string;
  breadcrumbHome: string;
  allResources: string;
  comparePlans: string;
  noArticles: string;
  notFoundTitle: string;
  notFoundText: string;
  backHome: string;
  copyright: (year: number) => string;
  featuresTitle: string;
  /** Title of /features, label above the area titles and breadcrumb name. */
  featuresHeading: string;
  soon: string;
  soonLegend: string;
  cookieSettings: string;
  figure: string;
  getStarted: string;
  startPlan: string;
  choosePlan: (name: string) => string;
  footerProduct: string;
  footerResources: string;
  footerFeatures: string;
  footerPricing: string;
  footerDesktop: string;
  footerGuides: string;
  footerWhatsNew: string;
  footerHelp: string;
  language: string;
  download: string;
  footerLegal: string;
  footerExplore: string;
  footerTagline: [string, string];
  privacy: string;
  terms: string;
  consent: { title: string; body: string; accept: string; decline: string; policy: string; label: string };
  learnMore: string;
  homeLabel: string;
};

const en: Ui = {
  signIn: 'Sign in',
  startFree: 'Get started for free',
  menu: 'Menu',
  closeMenu: 'Close menu',
  skipToContent: 'Skip to content',
  mainNav: 'Main',
  footerNav: 'Footer',
  perMonth: '/mo',
  perMonthLong: ' / month',
  free: 'Free',
  unlimited: 'Unlimited',
  applications: 'applications',
  searchProfiles: 'search profiles',
  interviewTemplates: 'interview templates',
  searchProfile: 'search profile',
  interviewTemplate: 'interview template',
  application: 'application',
  planTag: { free: 'Free', plus: 'Plus', max: 'Max' },
  readMore: 'Read the guide',
  readingTime: (min) => `${min} min read`,
  published: 'Published',
  updated: 'Updated',
  by: 'By',
  breadcrumbHome: 'Home',
  allResources: 'All resources',
  comparePlans: 'Compare plans',
  noArticles: 'No guides yet.',
  notFoundTitle: 'Page not found',
  notFoundText: 'The page you are looking for does not exist or has moved.',
  backHome: 'Back to home',
  copyright: (year) => `© ${year} Apply, All Rights Reserved`,
  featuresTitle: 'Everything in Apply.',
  featuresHeading: 'Features',
  soon: 'Soon',
  soonLegend: 'On the roadmap, not in the app yet.',
  cookieSettings: 'Cookie settings',
  figure: 'Fig.',
  getStarted: 'Get started',
  startPlan: 'Start free',
  choosePlan: (name) => `Choose ${name}`,
  footerProduct: 'Product',
  footerResources: 'Resources',
  footerFeatures: 'Features',
  footerPricing: 'Pricing',
  footerDesktop: 'Download',
  footerGuides: 'Guides',
  footerWhatsNew: 'What’s new',
  footerHelp: 'Help center',
  language: 'Language',
  download: 'Download for macOS',
  footerLegal: 'Legal',
  footerExplore: 'See every feature',
  footerTagline: ['The calm way', 'to find your next job.'],
  privacy: 'Privacy',
  terms: 'Terms',
  consent: {
    title: 'Cookie settings',
    body: 'We use cookies to make the site work and, if you agree, to measure its audience. No advertising. Read our privacy policy',
    accept: 'Accept all',
    decline: 'Reject optional',
    policy: 'here',
    label: 'Cookies',
  },
  learnMore: 'Learn more',
  homeLabel: 'Apply home',
};

export const ui: Record<Locale, Ui> = { en };
