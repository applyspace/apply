import type { Locale } from '@/site/lib/i18n';

/** An entry of a list menu. No `href`: there is no page yet, so it renders as text with a "Soon" pill. */
export type NavListEntry = { title: string; text: string; icon: string; href?: string; soon?: boolean };

/**
 * A header menu. `cards`: the Features card, with a label at the top left, a link to every feature at the top right
 * and one card per product area below (the areas come from content/fallback/areas.ts, not from here). `columns`: the
 * Product mega menu (founder, 7 Dec 2026: back to the v3 layout), entries in columns with a featured card on the
 * right. `list`: a plain list of entries.
 */
export type NavMenu =
  | { kind: 'cards'; label: string; cta: { label: string; href: string } }
  | {
      kind: 'columns';
      /** One column per step of the search (Find, Apply, Track, Prepare), each with its own icon tile colour. */
      groups: { title: string; entries: NavListEntry[] }[];
      /** Card on the right side of the menu. */
      featured?: { title: string; text: string; href: string; cta: string; kind: 'download' | 'internal' };
      /** Link under the columns. */
      footer?: { label: string; href: string };
    }
  | { kind: 'list'; entries: NavListEntry[] };

/**
 * Header menus, keyed by the href of the CMS nav item they open from (`/product`, `/resources`). Planned entries keep
 * `soon: true`: flip it when they ship.
 */
const en: Record<string, NavMenu> = {
  '/product': {
    kind: 'columns',
    groups: [
      {
        title: 'Find',
        entries: [
          { title: 'Board search', text: 'One search across the job boards you choose.', icon: 'search', href: '/product#job-offers', soon: true },
          { title: 'Job alerts', text: 'Hear about new matching offers first.', icon: 'bell', href: '/product#job-offers', soon: true },
        ],
      },
      {
        title: 'Apply',
        entries: [
          { title: 'Resume & profile', text: 'Import your resume, review your profile.', icon: 'upload', href: '/product#profile' },
          { title: 'Offer analysis', text: 'See how each offer fits your profile.', icon: 'ai', href: '/product#features', soon: true },
          { title: 'Cover letters', text: 'A first draft from the offer and you.', icon: 'pen', href: '/product#features', soon: true },
          { title: 'Autofill', text: 'Fill application forms from your profile.', icon: 'browser', href: '/product#features', soon: true },
        ],
      },
      {
        title: 'Track',
        entries: [
          { title: 'Applications', text: 'Board, table, timeline and map views.', icon: 'board', href: '/product#applications' },
          { title: 'Home overview', text: 'What matters today, on one page.', icon: 'home', href: '/product#features' },
          { title: 'Inbox sync', text: 'Replies and interviews, kept in sync.', icon: 'mail', href: '/product#features', soon: true },
        ],
      },
      {
        title: 'Prepare',
        entries: [
          { title: 'Interviews', text: 'Rounds, people, notes and questions.', icon: 'interview', href: '/product#interviews' },
          { title: 'Templates', text: 'Start each interview type from a template.', icon: 'check', href: '/product#interviews' },
        ],
      },
    ],
    featured: {
      title: 'Apply for macOS',
      text: 'Your searches run on your Mac, with your own job board sessions.',
      href: '/download',
      cta: 'Download for macOS',
      kind: 'download',
    },
    footer: { label: 'See every feature', href: '/features' },
  },
  '/resources': {
    kind: 'list',
    entries: [
      { title: 'What’s new', text: 'Every update to apply.', icon: 'sparkle', soon: true },
      { title: 'Guides', text: 'Practical guides for a calmer job search.', icon: 'note', href: '/resources' },
      { title: 'Help center', text: 'Answers to common questions.', icon: 'help', soon: true },
    ],
  },
};

export const navMenus: Record<Locale, Record<string, NavMenu>> = { en };
