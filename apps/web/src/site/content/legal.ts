/**
 * Privacy policy and terms. Plain English, true to what ships today.
 * `{{...}}` marks a fact only the founder can give (legal entity, contact address...): LegalPage shows it as a
 * highlighted "To complete" mark, so a missing fact is visible on the preview. Fill every one before production.
 */
export type LegalBlock = { title: string; paragraphs?: string[]; list?: string[]; cookieButton?: boolean };
export type LegalDoc = { path: '/privacy' | '/terms'; title: string; description: string; updated: string; intro: string; blocks: LegalBlock[] };

const ENTITY = '{{legal name, legal form, registered address and registration number of the company}}';
const CONTACT = 'support@applyspace.app';

export const privacyPolicy: LegalDoc = {
  path: '/privacy',
  title: 'Privacy policy',
  description: 'What Apply collects, why, where it is kept and how to control it.',
  updated: '26 December 2026',
  intro: 'Your job search is personal. This page says what we collect, why we need it and what you can do about it.',
  blocks: [
    {
      title: 'Who we are',
      paragraphs: [`Apply (applyspace.app) is run by ${ENTITY}. For any question about your data, write to ${CONTACT}.`],
    },
    {
      title: 'What we collect',
      list: [
        'The alpha: the email address you leave to join it.',
        'Your account: your name and email address, and the Google or LinkedIn account you sign in with.',
        'What you add to Apply: your profile, resume, experiences and documents, your search criteria, the offers you save, your applications and your interview notes.',
        'Technical data: your IP address, browser and the pages requested, kept in our host’s logs for security.',
        'Website audience, only if you accept: pages viewed, time spent and how far you scroll, sections seen, where you click, and a recording of your visit to the website (mouse movements, clicks and scrolls; anything you type is hidden). No advertising.',
      ],
    },
    {
      title: 'Why we use it',
      list: [
        'To write to you about the alpha (your consent, which you can withdraw with the unsubscribe link in every email).',
        'To run your account and show you your job search on every device (our contract with you).',
        'To keep the service secure and fix problems (our legitimate interest).',
        'To measure the website’s audience (your consent, which you can withdraw at any time).',
      ],
      paragraphs: ['We never sell your data and never use it for advertising.'],
    },
    {
      title: 'Where it is kept and who helps us',
      list: [
        'Supabase: database and sign-in, hosted in the European Union (Paris).',
        'Vercel: hosting of the website and the web app.',
        'Loops, a US company: keeps the alpha list and sends its emails. It sees your IP address when you join.',
        'PostHog: audience measurement and visit recordings, hosted in the European Union, only after you accept.',
        'Brandfetch: the company logos on this website load from its servers, which see your IP address.',
        'Geoapify: suggests places when you type a city.',
        'Your own AI account (Anthropic, OpenAI or Google), when you use an AI feature: the text you send goes to that provider, under its terms.',
      ],
      paragraphs: [
        'On the desktop app, searches run on your Mac with your own job board sessions. Your job board passwords and cookies stay on your computer.',
      ],
    },
    {
      title: 'How long we keep it',
      paragraphs: [
        'We keep the email you left for the alpha until you ask us to delete it.',
        'We keep your data while your account exists. When you delete your account, or ask us to, we delete your data, except what the law requires us to keep.',
      ],
    },
    {
      title: 'Your rights',
      paragraphs: [
        `You can access, correct, export or delete your data, object to its use and withdraw your consent. Write to ${CONTACT}. If you think we got something wrong, you can complain to the CNIL (cnil.fr) or to the data protection authority of your country.`,
      ],
    },
    {
      title: 'Cookies',
      paragraphs: [
        'We use what the service needs to work (your sign-in session, and your cookie choice, stored in your browser). Audience measurement runs only if you accept it. You can change your choice at any time.',
      ],
      cookieButton: true,
    },
    {
      title: 'Changes',
      paragraphs: ['When this policy changes, we update the date at the top of this page, and tell you in the app if the change matters.'],
    },
  ],
};

export const terms: LegalDoc = {
  path: '/terms',
  title: 'Terms of use',
  description: 'The rules for using Apply, on the web and on the desktop app.',
  updated: '8 December 2026',
  intro: 'The rules for using Apply, in plain words. By creating an account, you accept them.',
  blocks: [
    {
      title: 'The service',
      paragraphs: [
        `Apply helps you find job offers, apply, follow your applications and prepare your interviews, on the web and on macOS. It is run by ${ENTITY}.`,
        'Apply is an early product. Features change, some arrive later, and we may stop one if it no longer works.',
      ],
    },
    {
      title: 'Your account',
      paragraphs: [
        'You must be at least 16 to use Apply. Give accurate information and keep access to your account safe. You are responsible for what happens in it.',
      ],
    },
    {
      title: 'Plans and payment',
      paragraphs: [
        'The Free plan costs nothing. Paid plans (Plus and Max) and their prices are on the Pricing page. A paid plan renews each month until you cancel it; after cancelling, you keep it until the end of the month already paid, then return to Free. Your data is kept.',
      ],
    },
    {
      title: 'Your content',
      paragraphs: [
        'What you add to Apply stays yours. You allow us to store it and process it only to provide the service to you.',
      ],
    },
    {
      title: 'Job boards, offers and other services',
      paragraphs: [
        'When you connect a job board, an email or a calendar account, you use your own account and must follow that service’s terms. Apply is not affiliated with the job boards it works with.',
        'Offers come from third parties: we do not check them and cannot promise they are accurate or still open. Apply helps your search, but cannot promise a job.',
      ],
    },
    {
      title: 'AI features',
      paragraphs: [
        'AI features run on your own AI account and at its cost. AI can be wrong: read every insight, letter or answer before you use it.',
      ],
    },
    {
      title: 'Fair use',
      paragraphs: [
        'Do not use Apply to break the law, to send spam, to harm a job board or an employer, to copy Apply’s data at scale or to get around its security.',
      ],
    },
    {
      title: 'Liability',
      paragraphs: [
        'We do our best to keep Apply available and your data safe, but we provide the service as it is. As far as the law allows, we are not liable for indirect losses, such as a missed opportunity. Nothing here removes the rights consumers have by law.',
      ],
    },
    {
      title: 'Ending',
      paragraphs: [
        'You can delete your account at any time. We may suspend an account that breaks these terms, after telling you why when we can.',
      ],
    },
    {
      title: 'Law and contact',
      paragraphs: [`French law applies. If you live in another country, you keep the protections of its law. For any question, write to ${CONTACT}.`],
    },
  ],
};
