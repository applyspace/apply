/**
 * What's new (founder, 7 Dec 2026: a real page behind the Product menu link). Only shipped work, newest first, taken
 * from the repository's release tags. Add an entry when a release goes out.
 */
export type ChangelogEntry = { date: string; version: string; title: string; items: string[] };

export const changelog: ChangelogEntry[] = [
  {
    date: '2026-10-09',
    version: 'Alpha 0.4',
    title: 'A demo you can open in your browser',
    items: [
      'A hosted demo that opens on a ready-made search: product designer roles in France, with a sample of real Welcome to the Jungle offers.',
      'Onboarding saves your profile reliably and keeps its title in step with your first search.',
    ],
  },
  {
    date: '2026-04-19',
    version: 'Desktop 0.1 alpha',
    title: 'First build for macOS',
    items: ['An early preview of the desktop app, with a local database on your Mac. Not signed yet, and not for everyday use.'],
  },
];
