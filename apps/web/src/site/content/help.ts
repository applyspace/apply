/**
 * Help center (founder, 8 Dec 2026: replaces /resources). Questions grouped by topic. Keep every answer true to what
 * ships today; the pricing answers match content/fallback/pages.ts.
 */
export type HelpTopic = { id: string; title: string; text: string; items: { question: string; answer: string }[] };

export const helpIntro = { title: 'Help center', lead: 'Answers about Apply, your plan and your data.' };

/** Support contact (founder, 8 Dec 2026), under the topics. */
export const helpContact = { title: 'Still stuck?', text: 'Write to us, a person from the team answers.', email: 'support@applyspace.app' };

export const helpTopics: HelpTopic[] = [
  {
    id: 'getting-started',
    title: 'Getting started',
    text: 'What Apply does and where it runs.',
    items: [
      { question: 'What is Apply?', answer: 'Apply brings your job search into one place: offers from your job boards, your applications and their replies, and your interview preparation.' },
      { question: 'Where can I use Apply?', answer: 'On the web and in the macOS desktop app, with the same account. A mobile app and a Chrome extension are on the way.' },
      { question: 'Why a desktop app?', answer: 'The desktop app runs your searches on your Mac with your own job board sessions, so your accounts stay on your computer.' },
    ],
  },
  {
    id: 'plans',
    title: 'Plans and billing',
    text: 'Free, Plus and Max.',
    items: [
      { question: 'Is Apply free?', answer: 'Yes. The Free plan includes application tracking, interview preparation and the core tools, with a cap of 15 applications, one search profile and one interview template.' },
      { question: 'What counts as an application?', answer: 'Every application you save counts toward your cap. Free allows 15, Plus 99 and Max has no limit.' },
      { question: 'Can I change plan later?', answer: 'Yes. You can upgrade when you need more room and return to Free at any time.' },
      { question: 'What happens to my data if I go back to Free?', answer: 'Your data is kept. You return to the Free possibilities, which means a lower cap and fewer search profiles.' },
    ],
  },
  {
    id: 'ai-and-data',
    title: 'AI and your data',
    text: 'Who pays for AI, and where your search is kept.',
    items: [
      { question: 'Does Apply pay for AI?', answer: 'No. AI features run on your own AI accounts (Claude, OpenAI or Gemini), so you stay in control of the cost and of your documents.' },
      { question: 'Where is my data stored?', answer: 'Everything is stored in the cloud, in a hosted database with per-user access rules, so you find your search on any device.' },
    ],
  },
];
