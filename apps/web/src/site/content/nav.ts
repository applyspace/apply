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
  | { kind: 'list'; entries: NavListEntry[] }
  | {
      kind: 'steps';
      /** Product menu (founder, 7 Dec 2026): four big blocks, one per step of the search, each a title and one line. */
      steps: { title: string; text: string; icon: string; href: string }[];
      footer?: { label: string; href: string };
      /** Under the blocks, after the footer link: What's new (no page yet, plain text) and the download button. */
      whatsNew?: { title: string; href?: string };
      download?: { label: string; href: string };
    };

/**
 * Header menus, keyed by the href of the CMS nav item they open from (`/product`, `/resources`). No "Soon" badges for
 * now (founder, 7 Dec 2026): only the mobile app and the Chrome extension carry one, on the home.
 */
const en: Record<string, NavMenu> = {
  '/product': {
    kind: 'steps',
    steps: [
      { title: 'Find', text: 'Search across your job boards, saved criteria, alerts for new offers.', icon: 'search', href: '/product#job-offers' },
      { title: 'Apply', text: 'Job post insights, cover letter assistant, automated applications.', icon: 'pen', href: '/product#features' },
      { title: 'Track', text: 'Replies from your inbox, every application and process followed step by step.', icon: 'board', href: '/product#applications' },
      { title: 'Prepare', text: 'Interview rounds, people to meet, notes and questions.', icon: 'interview', href: '/product#interviews' },
    ],
    footer: { label: 'See every feature', href: '/features' },
    whatsNew: { title: 'What’s new' },
    download: { label: 'Download for macOS', href: '/download' },
  },
  '/resources': {
    kind: 'list',
    entries: [
      { title: 'Guides', text: 'Practical guides for a calmer job search.', icon: 'note', href: '/resources' },
      { title: 'Help center', text: 'Answers to common questions.', icon: 'help' },
    ],
  },
};

export const navMenus: Record<Locale, Record<string, NavMenu>> = { en };
