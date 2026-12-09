/**
 * Demo data of the /product demos: the fictional job search of John Doe, product designer in
 * San Francisco (founder, 8 Dec 2026: the search happens where the companies are, the Bay Area). Real, well-known companies with their Brandfetch icons (founder, 8 Dec 2026: the same ones as the home's
 * Connect section, no Spotify, no office-software makers); the applications themselves are illustrative. Dates are fixed, so the server render and
 * the interactive version always match. No React here: the static views (server) and the live demos (client)
 * both read it.
 */

export type DemoStatus = 'waiting' | 'interviewing' | 'accepted' | 'rejected' | 'ghosted';

/** Board columns, in the product order (Ghosted and Withdrawn are left out to keep the demo readable). */
/** Rejected applications are not shown on the board (founder, 8 Dec 2026). */
export const BOARD_COLUMNS: DemoStatus[] = ['waiting', 'interviewing', 'accepted'];

/** The site says "Offer received" for the accepted status: the company proposed a contract (founder, 8 Dec 2026). */
export const STATUS_LABEL: Record<DemoStatus, string> = {
  waiting: 'Waiting for answer',
  interviewing: 'Interviewing',
  accepted: 'Offer received',
  rejected: 'Rejected',
  ghosted: 'Ghosted',
};

export const STATUS_SHORT: Record<DemoStatus, string> = {
  waiting: 'Waiting',
  interviewing: 'Interviewing',
  accepted: 'Offer received',
  rejected: 'Rejected',
  ghosted: 'Ghosted',
};

/** Same tones as the product (components/applications/statusTone.ts), literal classes for the Tailwind scanner. */
export const STATUS_TONE: Record<DemoStatus, { dot: string; badge: string }> = {
  waiting: { dot: 'bg-stone-400', badge: 'bg-stone-100 text-stone-700' },
  interviewing: { dot: 'bg-blue-500', badge: 'bg-blue-50 text-blue-700' },
  accepted: { dot: 'bg-green-500', badge: 'bg-green-50 text-green-700' },
  rejected: { dot: 'bg-red-500', badge: 'bg-red-50 text-red-700' },
  ghosted: { dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700' },
};

/** Company marks: an initial on a quiet tint. */
const TINTS = [
  'bg-brand-100 text-stone-950',
  'bg-sky-100 text-sky-800',
  'bg-emerald-100 text-emerald-800',
  'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-800',
  'bg-stone-200 text-stone-800',
] as const;

export type Company = {
  name: string;
  tint: (typeof TINTS)[number];
  /** Brandfetch icon domain. */
  domain?: string;
  /** Use the brand's symbol on a white tile instead of its icon (when the icon is a shrunk wordmark). */
  symbol?: boolean;
};

const co = (name: string, tint: number, domain?: string, symbol?: boolean): Company => ({ name, tint: TINTS[tint % TINTS.length], domain, symbol });

export const COMPANIES = {
  marea: co('Airbnb', 0, 'airbnb.com'),
  kiwimo: co('Stripe', 2, 'stripe.com'),
  brindille: co('Qonto', 3, 'qonto.com'),
  opaline: co('Meta', 1, 'meta.com'),
  nordlys: co('Netflix', 5, 'netflix.com'),
  cobaltine: co('Nothing', 1, 'nothing.tech'),
  papillote: co('Vinted', 4, 'vinted.com'),
  vergerie: co('Uber', 2, 'uber.com'),
  halotec: co('Pinterest', 3, 'pinterest.com'),
  nimbalo: co('Apple', 0, 'apple.com'),
  ferma: co('Shopify', 4, 'shopify.com'),
  lumeo: co('Duolingo', 2, 'duolingo.com'),
  strava: co('Strava', 3, 'strava.com', true),
  blablacar: co('BlaBlaCar', 1, 'blablacar.com'),
  lego: co('Lego', 4, 'lego.com'),
} as const;

export type PlaceKey = 'sf' | 'ssf' | 'menlo' | 'cupertino' | 'losgatos' | 'remote';

/**
 * Where each company really is (its headquarters), as longitude and latitude: the Map view projects them onto the
 * Bay Area map (bayMap.ts). Companies with no Bay Area office are Remote.
 */
export const PLACES: Record<PlaceKey, { label: string; lon: number; lat: number } | { label: string; remote: true }> = {
  sf: { label: 'San Francisco', lon: -122.396, lat: 37.772 },
  ssf: { label: 'South San Francisco', lon: -122.385, lat: 37.665 },
  menlo: { label: 'Menlo Park', lon: -122.148, lat: 37.485 },
  cupertino: { label: 'Cupertino', lon: -122.009, lat: 37.335 },
  losgatos: { label: 'Los Gatos', lon: -121.963, lat: 37.257 },
  remote: { label: 'Remote', remote: true },
};

/** Short place name on cards. */
export const PLACE_SHORT: Record<PlaceKey, string> = {
  sf: 'San Francisco',
  ssf: 'South San Francisco',
  menlo: 'Menlo Park',
  cupertino: 'Cupertino',
  losgatos: 'Los Gatos',
  remote: 'Remote',
};

export type DemoApplication = {
  id: string;
  company: Company;
  title: string;
  place: PlaceKey;
  status: DemoStatus;
  /** ISO days, fixed. */
  applied: string;
  replied?: string;
  interview?: string;
  salary: string;
  /**
   * The company's offer, once it has made one ("Offer received"): its amount, the day it came and the day to answer by
   * (8 Dec 2026). A light emerald block on the board card, the next step in the table, an event on the timeline.
   */
  offer?: { amount: string; received: string; replyBy: string };
};

/** "Today" of the demo data. Labels are moved to the visitor's real today in the browser (DemoDay.tsx). */
export const TODAY = '2026-10-12';

export const APPLICATIONS: DemoApplication[] = [
  { id: 'a1', company: COMPANIES.marea, title: 'Senior Product Designer', place: 'sf', status: 'interviewing', applied: '2026-09-18', replied: '2026-09-23', interview: '2026-10-15', salary: '$165-185k' },
  { id: 'a2', company: COMPANIES.kiwimo, title: 'Product Designer', place: 'ssf', status: 'waiting', applied: '2026-10-06', salary: '$150-170k' },
  { id: 'a3', company: COMPANIES.brindille, title: 'Product Designer, Growth', place: 'remote', status: 'waiting', applied: '2026-10-02', salary: '$120-135k' },
  { id: 'a4', company: COMPANIES.opaline, title: 'Lead Product Designer', place: 'menlo', status: 'interviewing', applied: '2026-09-10', replied: '2026-09-17', interview: '2026-10-20', salary: '$190-215k' },
  { id: 'a5', company: COMPANIES.nordlys, title: 'UX/UI Designer', place: 'losgatos', status: 'accepted', applied: '2026-09-01', replied: '2026-09-05', salary: '$170-190k', offer: { amount: '$184k', received: '2026-10-09', replyBy: '2026-10-16' } },
  { id: 'a6', company: COMPANIES.cobaltine, title: 'Design System Designer', place: 'remote', status: 'waiting', applied: '2026-09-29', salary: '$130-145k' },
  { id: 'a7', company: COMPANIES.papillote, title: 'Product Designer', place: 'remote', status: 'rejected', applied: '2026-09-08', replied: '2026-09-22', salary: '$115-130k' },
  { id: 'a8', company: COMPANIES.vergerie, title: 'Senior UX Designer', place: 'sf', status: 'interviewing', applied: '2026-09-24', replied: '2026-10-01', interview: '2026-10-14', salary: '$155-175k' },
  { id: 'a9', company: COMPANIES.halotec, title: 'Product Designer, Mobile', place: 'sf', status: 'waiting', applied: '2026-10-08', salary: '$145-160k' },
  { id: 'a10', company: COMPANIES.nimbalo, title: 'Product Designer', place: 'cupertino', status: 'rejected', applied: '2026-09-03', replied: '2026-09-30', salary: '$160-180k' },
  { id: 'a11', company: COMPANIES.lumeo, title: 'Senior Product Designer', place: 'remote', status: 'waiting', applied: '2026-09-26', salary: '$150-165k' },
];

/** Card the hero hint moves once, from Waiting to Interviewing. */
export const HINT_CARD = 'a3';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** `12 Oct`, from an ISO day, without Intl or time zones. */
export function day(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

const toDays = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86_400_000;

/** An ISO day moved by `n` days. */
export function shiftDay(iso: string, n: number): string {
  return n ? new Date((toDays(iso) + n) * 86_400_000).toISOString().slice(0, 10) : iso;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** `Wed`, from an ISO day. */
export function weekday(iso: string): string {
  return WEEKDAYS[new Date(toDays(iso) * 86_400_000).getUTCDay()];
}

/** `today`, `yesterday`, `5 days ago`, relative to the demo's TODAY. */
export function ago(iso: string): string {
  const n = toDays(TODAY) - toDays(iso);
  if (n <= 0) return 'today';
  if (n === 1) return 'yesterday';
  return `${n} days ago`;
}

/** Timeline range of the demo. */
export const RANGE = { from: '2026-08-31', to: '2026-10-25' };

/** Position of an ISO day in RANGE, in percent. */
export function percent(iso: string): number {
  const from = toDays(RANGE.from);
  const to = toDays(RANGE.to);
  return Math.min(100, Math.max(0, ((toDays(iso) - from) / (to - from)) * 100));
}

/** Week ticks of the timeline (Mondays). */
export const WEEKS = ['2026-08-31', '2026-09-07', '2026-09-14', '2026-09-21', '2026-09-28', '2026-10-05', '2026-10-12', '2026-10-19'];

// ── Job offers ─────────────────────────────────────────────────────────────

export type Contract = 'Full-time' | 'Contract' | 'Freelance';
export type WorkMode = 'On-site' | 'Hybrid' | 'Remote';
export type City = 'San Francisco' | 'New York' | 'Seattle';

export type DemoOffer = {
  id: string;
  company: Company;
  title: string;
  city: City;
  contract: Contract;
  mode: WorkMode;
  salary: string;
  posted: string;
};

export const CONTRACTS: Contract[] = ['Full-time', 'Contract', 'Freelance'];
export const CITIES: City[] = ['San Francisco', 'New York', 'Seattle'];

export const OFFERS: DemoOffer[] = [
  { id: 'o1', company: COMPANIES.ferma, title: 'Senior Product Designer', city: 'New York', contract: 'Full-time', mode: 'Remote', salary: '$150-170k', posted: 'Today' },
  { id: 'o2', company: COMPANIES.cobaltine, title: 'Product Designer, Design System', city: 'San Francisco', contract: 'Full-time', mode: 'Remote', salary: '$140-160k', posted: 'Yesterday' },
  { id: 'o3', company: COMPANIES.strava, title: 'Product Designer, Athlete app', city: 'San Francisco', contract: 'Full-time', mode: 'Hybrid', salary: '$145-165k', posted: '2 days ago' },
  { id: 'o4', company: COMPANIES.halotec, title: 'UX Designer', city: 'San Francisco', contract: 'Contract', mode: 'On-site', salary: '$85/h', posted: '2 days ago' },
  { id: 'o5', company: COMPANIES.nimbalo, title: 'Lead Product Designer', city: 'San Francisco', contract: 'Full-time', mode: 'On-site', salary: '$210-240k', posted: '3 days ago' },
  { id: 'o6', company: COMPANIES.lego, title: 'Product Designer, Checkout', city: 'New York', contract: 'Full-time', mode: 'Hybrid', salary: '$130-150k', posted: '4 days ago' },
  { id: 'o7', company: COMPANIES.papillote, title: 'Freelance Product Designer', city: 'San Francisco', contract: 'Freelance', mode: 'Remote', salary: '$95/h', posted: '5 days ago' },
  { id: 'o8', company: COMPANIES.blablacar, title: 'Product Designer, Mobility', city: 'New York', contract: 'Full-time', mode: 'Remote', salary: '$120-140k', posted: '6 days ago' },
  { id: 'o9', company: COMPANIES.opaline, title: 'Senior UX Researcher', city: 'Seattle', contract: 'Contract', mode: 'Hybrid', salary: '$90/h', posted: '1 week ago' },
  { id: 'o10', company: COMPANIES.brindille, title: 'Product Designer', city: 'New York', contract: 'Full-time', mode: 'Remote', salary: '$125-140k', posted: '1 week ago' },
];

// ── Interviews ─────────────────────────────────────────────────────────────

export type StepState = 'done' | 'next' | 'later';

/**
 * The app a prep file lives in (founder, 8 Dec 2026: notes in Notion or Google Docs, slides in Google Slides,
 * plain PDFs), shown as its icon on the file.
 */
export type FileApp = 'notion' | 'docs' | 'slides' | 'pdf';

/** Someone met in a round: one portrait, or several stacked for a group. Photos live in public/site/people. */
export type Person = { name: string; role: string; photos: string[] };

const photo = (slug: string) => `/site/people/${slug}.webp`;

export type InterviewStep = {
  id: string;
  /** Interview stage, as in the product (HR, Manager, Design case, Team fit, Final). */
  stage: string;
  state: StepState;
  /** ISO day and time of the round, or `when` for one not scheduled yet. */
  on?: string;
  time?: string;
  when?: string;
  format: string;
  /**
   * The people met in the round, each with a portrait (founder, 9 Dec 2026: real photos, names that reflect the
   * diversity of a Bay Area team and fit each face). A team shows several faces stacked.
   */
  people: Person[];
  prep: string[];
  questions: string[];
  /** How it went, for past rounds. */
  debrief?: string;
  /** Files kept with the round, each in its app. */
  files: { name: string; app: FileApp }[];
};

export const PROCESS = {
  company: COMPANIES.marea,
  title: 'Senior Product Designer',
};

export const STEPS: InterviewStep[] = [
  {
    id: 's1',
    stage: 'HR call',
    state: 'done',
    on: '2026-09-23',
    time: '10:00',
    format: 'Video call, 30 min',
    people: [{ name: 'Camila Reyes', role: 'Talent partner', photos: [photo('camila-reyes')] }],
    prep: ['Two-minute pitch of my path', 'Salary range: $165-185k', 'Notice period: two weeks'],
    questions: ['How is the design team organised?', 'What does hybrid mean in practice?'],
    files: [
      { name: 'Pitch notes', app: 'notion' },
      { name: 'john-doe-cv.pdf', app: 'pdf' },
    ],
    debrief: 'Warm call. Team of six designers, three days a week at the office. Next: the hiring manager.',
  },
  {
    id: 's2',
    stage: 'Hiring manager',
    state: 'done',
    on: '2026-10-01',
    time: '16:30',
    format: 'On site, 45 min',
    people: [{ name: 'Kofi Mensah', role: 'Head of Design', photos: [photo('kofi-mensah')] }],
    prep: ['Walk through the Atelier Brume booking redesign', 'One project that failed, and what changed', 'Read their latest release notes'],
    questions: ['What would success look like after six months?', 'How do designers and engineers decide together?'],
    files: [
      { name: 'Atelier Brume case study', app: 'slides' },
      { name: 'Portfolio 2026.pdf', app: 'pdf' },
    ],
    debrief: 'Good fit on research habits. He asked for a design case on the onboarding flow.',
  },
  {
    id: 's3',
    stage: 'Design case',
    state: 'next',
    on: '2026-10-15',
    time: '14:00',
    format: 'On site, 1 h, presentation',
    people: [
      { name: 'Kofi Mensah', role: 'Head of Design', photos: [photo('kofi-mensah')] },
      { name: 'Mai Nguyen', role: 'Product manager', photos: [photo('mai-nguyen')] },
    ],
    prep: ['Rehearse the case in 20 minutes', 'Bring two process artefacts', 'Name one trade-off I would revisit'],
    questions: ['Which metric do you watch for onboarding?', 'Who owns the design system today?'],
    files: [
      { name: 'Design case notes', app: 'notion' },
      { name: 'Onboarding case brief', app: 'docs' },
      { name: 'Case slides', app: 'slides' },
    ],
  },
  {
    id: 's4',
    stage: 'Team fit',
    state: 'later',
    when: 'To be scheduled',
    format: 'Lunch with the team',
    people: [{ name: 'Product team', role: 'Designers and engineers', photos: [photo('team-1'), photo('team-2'), photo('team-3')] }],
    prep: ['Ask how critiques run', 'Note what they enjoy in the week'],
    questions: ['What is a typical week like?'],
    files: [],
  },
  {
    id: 's5',
    stage: 'Final',
    state: 'later',
    when: 'To be scheduled',
    format: 'Video call, 30 min',
    people: [{ name: 'Amara Okafor', role: 'Design Director', photos: [photo('amara-okafor')] }],
    prep: ['Why Airbnb, in three sentences'],
    questions: ['Where do you want the product to be in two years?'],
    files: [{ name: 'Offer comparison', app: 'notion' }],
  },
];

// ── Profile from a resume ──────────────────────────────────────────────────

export const RESUME_FILE = 'john-doe-cv.pdf';

export const PROFILE = {
  name: 'John Doe',
  headline: 'Product Designer',
  location: 'San Francisco, CA',
  experience: [
    { title: 'Product Designer', company: 'Atelier Brume', dates: '2022 - now' },
    { title: 'UX/UI Designer', company: 'Studio Ondine', dates: '2020 - 2022' },
    { title: 'UX Designer', company: 'Agence Pivot', dates: '2018 - 2020' },
  ],
  education: [{ title: 'Master, Interaction design', company: 'École de design de Nantes', dates: '2016 - 2018' }],
  languages: ['French, native', 'English, fluent'],
  skills: ['Figma', 'Design systems', 'User research', 'Prototyping', 'Accessibility', 'Workshops'],
};

/** Reading steps shown while the resume is parsed. */
export const READING_STEPS = ['Reading the file', 'Finding your experience', 'Finding education and languages', 'Listing your skills'];
