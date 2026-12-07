import type { ReactNode } from 'react';
import { Point, Story } from './Story';
import { Icon } from '@/site/components/demos/parts';
import { homeStories } from '@/site/content/home';
import { cn } from '@/site/lib/cn';

const [insights, letter, send] = homeStories.apply.points;

/** Acme's logo, drawn here: a fictional company. */
function AcmeLogo({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl bg-stone-950', className)}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M12 3L21.5 20H2.5L12 3Z" fill="#fff" />
        <path d="M12 11L16 18H8L12 11Z" fill="#1c1917" />
      </svg>
    </span>
  );
}

const screen = 'rounded-2xl bg-white text-left shadow-[0_0_0_1px_rgb(44_13_41/0.06),0_14px_36px_rgb(44_13_41/0.08)]';
const label = 'font-mono text-[10.5px] tracking-wide text-stone-500 uppercase';

function Mark({ kind, children }: { kind: 'must' | 'nice'; children: ReactNode }) {
  return <mark className={cn('rounded-[3px] px-0.5 text-stone-950', kind === 'must' ? 'bg-[#fbe3a8]/80' : 'bg-[#cfe9d8]/90')}>{children}</mark>;
}

/** Block 1: the job post with its key phrases highlighted, and the insights read from it. */
function OfferArt() {
  return (
    <div className="relative h-full">
      <div className={cn(screen, 'p-5')}>
        <div className="flex items-center gap-3">
          <AcmeLogo />
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold tracking-tight text-stone-950">Senior Product Designer</p>
            <p className="text-[12px] text-stone-500">Acme · Paris · Hybrid</p>
          </div>
        </div>
        <p className="mt-4 text-[12.5px] font-semibold text-stone-950">What we’re looking for</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[12.5px] leading-[1.55] text-stone-600">
          <li>
            <Mark kind="must">5+ years in product design</Mark>
          </li>
          <li>
            A <Mark kind="must">portfolio of mobile work</Mark>
          </li>
          <li>
            <Mark kind="nice">Design systems</Mark> are a plus
          </li>
          <li>Clear writing, sharing work early</li>
        </ul>
      </div>
      <div className={cn(screen, 'absolute top-[196px] right-[-10px] w-[62%] p-4')}>
        <p className={label}>Insights</p>
        <ul className="mt-2 space-y-1.5 text-[12px] text-stone-700">
          <li className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#f2c14e]" />2 must-haves
          </li>
          <li className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#7cc49a]" />1 nice to have
          </li>
          <li className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-stone-400" />
            Small, fast team
          </li>
        </ul>
      </div>
    </div>
  );
}

/** Block 2: the cover letter being written, from the profile and the offer. */
function LetterArt() {
  return (
    <div className={cn(screen, 'flex h-full flex-col p-5')}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-stone-950">Cover letter · Acme</p>
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">Draft</span>
      </div>
      <div className="mt-2.5 flex gap-1.5">
        {['Warm', 'Concise', 'English'].map((t, i) => (
          <span key={t} className={cn('rounded-full px-2 py-0.5 text-[11px]', i === 0 ? 'bg-stone-950 text-white' : 'border border-stone-200 text-stone-600')}>
            {t}
          </span>
        ))}
      </div>
      <div className="mt-4 space-y-2.5 text-[12.5px] leading-[1.6] text-stone-700">
        <p>Hello Acme team,</p>
        <p>
          I’ve spent six years designing mobile products end to end, most recently an ordering flow used by 30,000 people a day. Your
          <span className="ml-0.5 inline-block h-[1.05em] w-[1.5px] translate-y-[2px] bg-stone-900 motion-safe:animate-pulse" />
        </p>
        <span className="block h-1.5 w-[70%] rounded-full bg-stone-100" />
        <span className="block h-1.5 w-[50%] rounded-full bg-stone-100" />
      </div>
    </div>
  );
}

/** Block 3: the application form, filled in from the profile, with the documents attached. */
function AutofillArt() {
  const fields = [
    { k: 'Full name', v: 'Camille Aubert' },
    { k: 'Email', v: 'camille.aubert@mail.com' },
    { k: 'LinkedIn', v: 'linkedin.com/in/camilleaubert' },
  ];
  const docs = [
    { icon: 'pdf' as const, name: 'CV - Camille Aubert.pdf' },
    { icon: 'upload' as const, name: 'Portfolio - selection 2026' },
  ];
  return (
    <div className={cn(screen, 'flex h-full flex-col p-5')}>
      <div className="flex items-center gap-2.5">
        <AcmeLogo className="size-7 rounded-lg" />
        <p className="text-[13px] font-semibold text-stone-950">Apply to Acme</p>
        <span className="ml-auto rounded-full bg-[#dcefe3] px-2 py-0.5 text-[10.5px] text-[#1f5f3d]">Filled from your profile</span>
      </div>
      <ul className="mt-4 space-y-2">
        {fields.map((f) => (
          <li key={f.k}>
            <p className="text-[10.5px] text-stone-500">{f.k}</p>
            <p className="mt-0.5 flex items-center justify-between rounded-md border border-stone-200 px-2 py-1.5 text-[12px] text-stone-900">
              <span className="truncate">{f.v}</span>
              <Icon name="tick" size={12} className="text-[#2f8a57]" />
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[10.5px] text-stone-500">Attachments</p>
      <ul className="mt-1 space-y-1.5">
        {docs.map((d) => (
          <li key={d.name} className="flex items-center gap-2 rounded-md bg-stone-100 px-2 py-1.5 text-[12px] text-stone-900">
            <Icon name={d.icon} size={13} className="text-stone-600" />
            <span className="truncate">{d.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const BLOCKS = [
  { point: insights, art: <OfferArt /> },
  { point: letter, art: <LetterArt /> },
  { point: send, art: <AutofillArt /> },
];

/**
 * Apply (founder, 7 Dec 2026): three blocks, the job post with its insights, the cover letter being written, and the
 * application filled in with the documents attached. Each piece of interface sits on a quiet neutral panel, with its
 * point written underneath. Static, decorative HTML: the points carry the meaning.
 */
export function ApplyStory() {
  return (
    <Story id="apply" story={homeStories.apply} align="left">
      <ul className="mx-auto grid max-w-[1180px] gap-6 md:grid-cols-3 md:gap-5">
        {BLOCKS.map((b) => (
          <li key={b.point.title}>
            <div aria-hidden className="home-apply-panel">
              {b.art}
            </div>
            <Point point={b.point} className="mt-4 px-1" />
          </li>
        ))}
      </ul>
    </Story>
  );
}
