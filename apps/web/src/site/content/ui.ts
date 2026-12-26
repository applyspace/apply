import type { Locale } from '@/site/lib/i18n';

/** The groups of the plan comparison of /pricing, by concept (PlanComparison). */
export type CompareGroup = 'find' | 'apply' | 'track' | 'prepare' | 'connections' | 'more';

/** Interface strings that are not CMS content. One object per locale. */
export type Ui = {
  signIn: string;
  joinAlpha: string;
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
  /** The plan comparison under the plan cards of /pricing: its title, the hidden header of the features column and its groups. */
  compareTitle: string;
  compareFeature: string;
  compareGroups: Record<CompareGroup, string>;
  included: string;
  notIncluded: string;
  noArticles: string;
  notFoundTitle: string;
  notFoundText: string;
  backHome: string;
  notFoundProduct: string;
  copyright: (year: number) => string;
  featuresTitle: string;
  /** Title of /features, label above the area titles and breadcrumb name. */
  featuresHeading: string;
  soon: string;
  soonLegend: string;
  cookieSettings: string;
  figure: string;
  getStarted: string;
  footerProduct: string;
  footerResources: string;
  footerFeatures: string;
  footerConnections: string;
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
  alpha: {
    title: string;
    description: string;
    lead: string;
    emailLabel: string;
    emailPlaceholder: string;
    submit: string;
    sending: string;
    joinedTitle: string;
    joined: (email: string) => string;
    invalid: string;
    tooMany: string;
    failed: string;
    noteBefore: string;
    noteLink: string;
    haveAccount: string;
  };
  learnMore: string;
  homeLabel: string;
};

const en: Ui = {
  signIn: 'Sign in',
  joinAlpha: 'Join the alpha',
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
  allResources: 'All guides',
  comparePlans: 'Compare plans',
  compareTitle: 'Plans & features',
  compareFeature: 'Feature',
  // Named like the home's sections (Find, Apply, Track, Prepare, Connections).
  compareGroups: { find: 'Find', apply: 'Apply', track: 'Track', prepare: 'Prepare', connections: 'Connections', more: 'More' },
  included: 'Included',
  notIncluded: 'Not included',
  noArticles: 'No guides yet.',
  // A light joke, not a wall of text.
  notFoundTitle: 'This page didn’t get the job.',
  notFoundText: 'It moved on, or never existed. Your next job is still out there, and we can help you find it.',
  backHome: 'Back to home',
  notFoundProduct: 'See how it works',
  copyright: (year) => `© ${year} Apply`,
  featuresTitle: 'Everything in Apply.',
  featuresHeading: 'Features',
  soon: 'Soon',
  soonLegend: 'On the roadmap, not in the app yet.',
  cookieSettings: 'Cookie settings',
  figure: 'Fig.',
  getStarted: 'Get started',
  footerProduct: 'Product',
  footerResources: 'Resources',
  footerFeatures: 'Features',
  footerConnections: 'Connections',
  footerPricing: 'Pricing',
  footerDesktop: 'Download',
  footerGuides: 'Guides',
  footerWhatsNew: "What's new",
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
    body: 'We use cookies to make the site work and, if you agree, to measure its audience and record visits to improve it (anything you type stays hidden). No advertising. Read our privacy policy',
    accept: 'Accept all',
    decline: 'Reject optional',
    policy: 'here',
    label: 'Cookies',
  },
  alpha: {
    title: 'Join the alpha',
    description: 'Leave your email to join the Apply alpha. We write to you when your spot is ready.',
    lead: 'Leave your email. We’ll write to you when your spot is ready.',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@example.com',
    submit: 'Join the alpha',
    sending: 'Joining…',
    joinedTitle: 'You’re on the list.',
    joined: (email) => `We’ll write to ${email} when your spot is ready.`,
    invalid: 'Enter a valid email address.',
    tooMany: 'Too many tries. Wait a minute, then try again.',
    failed: 'Your email could not be saved. Try again in a moment.',
    noteBefore: 'We only use your email for the alpha, and you can unsubscribe at any time.',
    noteLink: 'Privacy policy',
    haveAccount: 'Already have an account?',
  },
  learnMore: 'Learn more',
  homeLabel: 'Apply home',
};

export const ui: Record<Locale, Ui> = { en };
