import type { Locale } from '@/site/lib/i18n';

/** An entry of a list menu. No `href`: there is no page yet, so it renders as text with a "Soon" pill. */
export type NavListEntry = { title: string; text: string; icon: string; href?: string; soon?: boolean };

/**
 * A header menu. `cards`: the Features card, with a label at the top left, a link to every feature at the top right
 * and one card per product area below (the areas come from content/fallback/areas.ts, not from here). `list`: a plain
 * list of entries.
 */
export type NavMenu =
  | { kind: 'cards'; label: string; cta: { label: string; href: string } }
  | { kind: 'list'; entries: NavListEntry[] };

/**
 * Header menus, keyed by the href of the CMS nav item they open from (`/product`, `/resources`). Planned entries keep
 * `soon: true`: flip it when they ship.
 */
const en: Record<string, NavMenu> = {
  '/product': { kind: 'cards', label: 'Features', cta: { label: 'All features', href: '/features' } },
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
