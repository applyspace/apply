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

export type HomeIntegrationGroup = { label: string; items: { name: string; domain: string }[] };

export const homeStories = {
  connect: {
    title: 'Bring your job boards. We’ll do the searching.',
    lead: 'Connect the accounts you already use. Apply searches them together and brings every offer into one list.',
    points: [
      { title: 'Your accounts', text: 'Signed in with your own sessions, kept on your Mac.' },
      { title: 'One search', text: 'Every board at once. An offer posted twice shows up once.' },
      { title: 'Saved criteria', text: 'Your filters and deal-breakers, applied to every search.' },
    ],
  },
  apply: {
    title: 'Know what an offer really asks for.',
    lead: 'Read between the lines of a job post, then answer it with the right words.',
    points: [
      { title: 'Offer insights', text: 'Must-haves, nice-to-haves and signals, pulled out of the post.' },
      { title: 'Cover letter assistant', text: 'A draft from your profile and this offer, in your tone.' },
      { title: 'Ready to send', text: 'Resume, portfolio and profile attached to the offer.' },
    ],
  },
  track: {
    title: 'Every application, exactly where you left it.',
    lead: 'Board, table, timeline or map: four views on the same applications.',
    points: [
      { title: 'Clear statuses', text: 'Waiting, interviewing, accepted, rejected, ghosted or withdrawn.' },
      { title: 'Next step', text: 'Each application keeps its next step, so you know what to do today.' },
      { title: 'Follow-ups', text: 'No reply after 14 days? Apply tells you it’s time to follow up.' },
    ],
  },
  prepare: {
    title: 'Show up to every interview like you’ve been there before.',
    lead: 'Every round of every process, with what you need to walk in ready.',
    points: [
      { title: 'Rounds', text: 'Each process laid out round by round, from the first call to the offer.' },
      { title: 'People', text: 'Who you’re meeting, their role, and what you already know.' },
      { title: 'Notes and questions', text: 'Your notes, the questions to ask, and templates to start from.' },
    ],
  },
  integrations: {
    title: 'Plays well with your tools.',
    lead: 'Your mail, your calendar, your documents, and your own AI.',
    points: [],
  },
} satisfies Record<string, HomeStory>;

/** Logos of the integrations section, by category (Brandfetch). LinkedIn is a profile source, not a tool (founder, 7 Dec 2026). */
export const homeIntegrations: HomeIntegrationGroup[] = [
  { label: 'Mail', items: [{ name: 'Gmail', domain: 'gmail.com' }, { name: 'Outlook', domain: 'outlook.com' }] },
  { label: 'Calendar', items: [{ name: 'Google Calendar', domain: 'calendar.google.com' }, { name: 'Outlook Calendar', domain: 'outlook.com' }, { name: 'Apple Calendar', domain: 'icloud.com' }] },
  { label: 'AI', items: [{ name: 'Claude', domain: 'claude.ai' }, { name: 'ChatGPT', domain: 'chatgpt.com' }, { name: 'Gemini', domain: 'gemini.google.com' }] },
  { label: 'Docs', items: [{ name: 'Google Drive', domain: 'drive.google.com' }, { name: 'Dropbox', domain: 'dropbox.com' }, { name: 'Notion', domain: 'notion.so' }] },
];

/** The last word before the footer, with the download button. */
export const homeClosing = { title: ['Your next job won’t find itself.', 'Almost.'], lead: 'Free to start, on macOS today.' };

export const homeSections = {
  boards: {
    title: 'Every job board, one search',
    text: 'Pick your job boards once. Apply searches them all together and brings every offer into one list.',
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
  },
  apps: {
    title: ['Wherever you search,', 'across your devices'],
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
