import type { Cta } from './types';

/**
 * Home sections under the hero (founder, 7 Dec 2026): connect your job boards, apply, track, prepare, integrations,
 * your devices, closing. The boards list below feeds the Connect section.
 * Words taken from the v3 home (content/fallback/home.ts on main). Keep it truthful: `soon: true` on anything not
 * shipped shows a "Soon" badge. Brand names of the job boards appear only here. The boards lead stays on two lines at
 * most (founder, 7 Dec 2026).
 */
export type HomeApp = { key: 'desktop' | 'mobile' | 'extension'; title: string; text: string; soon?: boolean; cta: Cta };

/**
 * The home sections after the hero (founder, 7 Dec 2026): a centred title and lead, then a visual laid out left and
 * right, with each point written where it belongs in the visual (as a caption or a legend), not in columns below.
 */
export type HomePoint = { title: string; text: string };
export type HomeStory = { title: string; lead: string; points: HomePoint[] };

/** A logo from Brandfetch (by domain: icon, symbol or logo; or a brand's library asset), or an official file in `public/brands`. */
export type BrandLogo = { icon: string } | { symbol: string } | { logo: string } | { brand: string; asset: string } | { src: string };
export type HomeIntegration = { name: string; logo: BrandLogo; fill?: boolean; size?: string };
export type HomeIntegrationGroup = { label: string; items: HomeIntegration[] };

export const homeStories = {
  connect: {
    title: 'Connect your job boards. We’ll do the searching.',
    lead: 'We aggregate the job boards you already use. Every offer lands in one list.',
    points: [],
  },
  apply: {
    // Shorter title, "Application autofill"; captions fill two full lines, never more (founder, 8 Dec 2026).
    title: 'Every offer, decoded.',
    lead: 'Read between the lines of a job post, then answer it with the right words.',
    points: [
      { title: 'Job offer insights', text: 'Must-haves and nice-to-haves pulled out of the post, matched against your profile before you apply.' },
      { title: 'Cover letter assistant', text: 'A first draft from your profile, your resume and the offer, written with your own AI account.' },
      { title: 'Application autofill', text: 'Forms filled in from your profile, resume and portfolio attached. Check every field, then send.' },
    ],
  },
  track: {
    // Centred, the view switch in place of a lead, no points (founder, 7 Dec 2026).
    title: 'The right view for every application.',
    lead: '',
    points: [],
  },
  prepare: {
    // Shorter title, centred, the demo plays the rounds by itself (founder, 7 Dec 2026).
    title: 'Walk into every interview ready.',
    lead: 'Every round, the people you’ll meet, your notes and the questions to ask.',
    points: [],
  },
  integrations: {
    // What each tool brings, on two lines at most (founder, 8 Dec 2026).
    title: 'Works with the tools you already use.',
    lead: 'Your LinkedIn profile, replies from your inbox, interviews in your calendar, notes in your docs and your own AI.',
    points: [],
  },
} satisfies Record<string, HomeStory>;

/**
 * Logos of the integrations section, by category (founder, 7 Dec 2026). Checked in a browser on Brandfetch's CDN
 * (7 Dec 2026): each tile shows that product's current logo, never recoloured. Gmail, Google Calendar and Gemini are
 * Google's own assets; Claude is the Claude spark; ChatGPT is the OpenAI mark; Outlook is its `logo` mark, since its
 * `icon` is a social avatar (a blue square around a small tile). Outlook Calendar shows Outlook's mark (it has no logo
 * of its own; founder, 8 Dec 2026). Notion is its symbol; Google Drive is Google's own asset. Brandfetch only returns
 * the Microsoft or Outlook marks for OneDrive, so its logo is the official app icon from Microsoft's OneDrive page
 * (`public/brands/onedrive.svg`, OneDrive-Icon-FY26.svg, founder's go, 8 Dec 2026). Apple Calendar is left out:
 * Brandfetch only returns iCloud. LinkedIn is a profile source, not a tool.
 */
/**
 * Connections (founder, 8 Dec 2026): LinkedIn, Gmail, Google Calendar, Outlook, Notion, Google Drive, OneDrive,
 * Claude, ChatGPT, Gemini.
 */
export const homeIntegrations: HomeIntegrationGroup[] = [
  {
    label: 'Mail',
    items: [
      { name: 'Gmail', logo: { brand: 'id6O2oGzv-', asset: 'idBP5ltu-a' } },
      { name: 'Outlook', logo: { logo: 'outlook.com' } },
    ],
  },
  {
    label: 'Calendar',
    // Outlook's mark stands for its calendar too (founder, 8 Dec 2026).
    items: [
      { name: 'Google Calendar', logo: { brand: 'id6O2oGzv-', asset: 'idMX2_OMSc' } },
      { name: 'Outlook Calendar', logo: { logo: 'outlook.com' } },
    ],
  },
  {
    label: 'Docs',
    // Where interview notes, slides and files live (founder, 8 Dec 2026).
    items: [
      { name: 'Notion', logo: { symbol: 'notion.so' } },
      { name: 'Google Drive', logo: { brand: 'id6O2oGzv-', asset: 'idncaAgFGT' } },
      // The cloud is wide and short: drawn a little bigger so it weighs as much as its neighbours.
      { name: 'OneDrive', logo: { src: '/brands/onedrive.svg' }, size: 'size-12' },
    ],
  },
  {
    label: 'AI',
    items: [
      { name: 'Claude', logo: { symbol: 'claude.ai' } },
      { name: 'ChatGPT', logo: { symbol: 'openai.com' }, size: 'size-12' },
      { name: 'Gemini', logo: { brand: 'id6O2oGzv-', asset: 'idYgLxDNTi' } },
    ],
  },
];

/** The last word before the footer, with the download button. */
export const homeClosing = { title: ['Your next job is out there.', 'Go find it.'], lead: 'Free to start, on macOS today.' };

export const homeSections = {
  boards: {
    title: 'Every job board, one search',
    text: 'Pick your job boards once. Apply searches them all together and brings every offer into one list.',
    items: [
      // By reach for a global audience (EU, US, UK), founder 7 Dec 2026.
      { name: 'LinkedIn', domain: 'linkedin.com' },
      { name: 'Indeed', domain: 'indeed.com' },
      { name: 'Glassdoor', domain: 'glassdoor.com' },
      { name: 'Welcome to the Jungle', domain: 'welcometothejungle.com' },
      { name: 'HelloWork', domain: 'hellowork.com' },
      { name: 'Jobs That Make Sense', domain: 'jobsthatmakesense.org' },
    ],
  },
  apps: {
    title: ['Wherever you search,', 'across your devices.'],
    items: [
      {
        key: 'desktop',
        title: 'Desktop app',
        // Each card's text on two lines at most on desktop (founder, 8 Dec 2026).
        text: 'Runs your searches on your Mac, signed in to your own job boards.',
        cta: { label: 'Download for macOS', href: '/download', kind: 'download' },
      },
      {
        key: 'mobile',
        title: 'Mobile app',
        soon: true,
        text: 'Brings your applications and prep notes along to every interview.',
        cta: { label: 'Get notified', href: '/login', kind: 'app' },
      },
      {
        key: 'extension',
        title: 'Chrome extension',
        soon: true,
        text: 'Saves offers from any page and fills forms from your profile.',
        cta: { label: 'Get notified', href: '/login', kind: 'app' },
      },
    ] satisfies HomeApp[],
  },
};
