import type { MenuArtKey } from '@/site/components/layout/MenuArt';

/**
 * Product pages (founder, 8 Dec 2026): /product gives the overview, then one page per step of the search, Find,
 * Apply, Track and Prepare, at /product/<slug>. Same names and one-liners as the Product menu (content/nav.ts). Keep
 * every feature true to what the app does.
 */
export type ProductAreaSlug = MenuArtKey;
export type ProductArea = {
  slug: ProductAreaSlug;
  name: string;
  /** One line, as in the Product menu. */
  summary: string;
  title: string;
  lead: string;
  features: { title: string; text: string }[];
};

export const productOverview = {
  title: 'Everything for your job search, in one app.',
  lead: 'Find the right offers, apply faster, follow every application and walk into every interview ready.',
};

export const productAreas: ProductArea[] = [
  {
    slug: 'find',
    name: 'Find',
    summary: 'Search across your job boards, saved criteria, alerts for new offers.',
    title: 'Every offer, from the boards you already use.',
    lead: 'Connect your job boards once. Apply searches them together and brings every offer into one list.',
    features: [
      { title: 'Your job boards, connected', text: 'Sign in to the boards you already use. Their offers land in one list.' },
      { title: 'Search profiles', text: 'Save your criteria once: role, city, contract and salary.' },
      { title: 'Filters', text: 'Narrow the list by contract, place and remote work.' },
      { title: 'New offer alerts', text: 'Know when a new offer matches one of your search profiles.' },
      { title: 'Like or not interested', text: 'Sort offers in one tap and keep the list clean.' },
    ],
  },
  {
    slug: 'apply',
    name: 'Apply',
    summary: 'Job offer insights, cover letter assistant, application autofill.',
    title: 'Apply faster, with every detail right.',
    lead: 'Read the job post better, write the cover letter, then fill the form in one go.',
    features: [
      { title: 'Job offer insights', text: 'What the role asks for, what matches your profile and what is missing.' },
      // A writing assistant: you write, it writes no first draft (founder, 8 Dec 2026).
      { title: 'Cover letter assistant', text: 'You write it, helped by the offer analysis and your experience, with your own AI account.' },
      { title: 'Application autofill', text: 'Forms filled from your resume and profile.' },
      { title: 'Your documents, ready', text: 'Resume, portfolio and profile attached to each application.' },
    ],
  },
  {
    slug: 'track',
    name: 'Track',
    summary: 'Replies from your inbox, every application followed step by step.',
    title: 'See where every application stands.',
    lead: 'Replies from your inbox and every step of every process, in the view you like.',
    features: [
      { title: 'Reply tracking', text: 'Replies in Gmail or Outlook update the application they belong to.' },
      { title: 'Four views', text: 'Board, table, timeline or map, on the same applications.' },
      { title: 'Every step', text: 'From applied to offer, each process followed round by round.' },
    ],
  },
  {
    slug: 'prepare',
    name: 'Prepare',
    summary: 'Interview rounds, people to meet, notes and questions.',
    title: 'Walk into every interview ready.',
    lead: 'Every round of the process, the people you will meet, your notes and your questions.',
    features: [
      { title: 'Interview rounds', text: 'Each round with its date, its format and what to expect.' },
      { title: 'People to meet', text: 'Who you will talk to, and their role.' },
      { title: 'Notes and questions', text: 'Prepare your answers and the questions you want to ask.' },
      { title: 'Calendar sync', text: 'Interviews in Google Calendar or Outlook.' },
    ],
  },
];
