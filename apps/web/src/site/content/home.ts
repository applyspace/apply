import type { Cta } from './types';

/**
 * Home sections under the hero (founder, 7 Dec 2026): the offers gathered from every job board, then the apps.
 * Words taken from the v3 home (content/fallback/home.ts on main). Keep it truthful: `soon: true` on anything not
 * shipped shows a "Soon" badge. Brand names of the job boards appear only here, with the "Brands belong to their
 * owners" note (founder decision, 11 Oct 2026).
 */
export type HomeApp = { key: 'desktop' | 'mobile' | 'extension'; title: string; text: string; soon?: boolean; cta: Cta };

export const homeSections = {
  boards: {
    title: 'Every job board, one search',
    text: 'Set your search once. Apply looks through the job boards you choose at the same time, from the desktop app with your own sessions, and brings every match into one list.',
    items: [
      { name: 'Welcome to the Jungle', domain: 'welcometothejungle.com' },
      { name: 'LinkedIn', domain: 'linkedin.com' },
      { name: 'Indeed', domain: 'indeed.com' },
      { name: 'HelloWork', domain: 'hellowork.com' },
      { name: 'Jobs That Make Sense', domain: 'jobsthatmakesense.com' },
      { name: 'Glassdoor', domain: 'glassdoor.com' },
      { name: 'Collective.work', domain: 'collective.work' },
      { name: 'France Travail', domain: 'francetravail.org' },
    ],
    note: 'Brands belong to their owners',
  },
  apps: {
    title: 'With you, wherever you search',
    items: [
      {
        key: 'desktop',
        title: 'Desktop app',
        text: 'Runs your searches on your Mac with your own job board sessions. Same account as the web.',
        cta: { label: 'Download for macOS', href: '/download', kind: 'download' },
      },
      {
        key: 'mobile',
        title: 'Mobile app',
        soon: true,
        text: 'Check an application or read your prep notes on the way to an interview.',
        cta: { label: 'Get notified', href: '/login', kind: 'app' },
      },
      {
        key: 'extension',
        title: 'Chrome extension',
        soon: true,
        text: 'Save an offer from any page and fill application forms from your profile.',
        cta: { label: 'Get notified', href: '/login', kind: 'app' },
      },
    ] satisfies HomeApp[],
  },
};
