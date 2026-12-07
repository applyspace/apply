import type { CSSProperties, ReactNode } from 'react';
import { Point, Story } from './Story';
import { Icon } from '@/site/components/demos/parts';
import type { HomePoint } from '@/site/content/home';
import { homeStories } from '@/site/content/home';
import { cn } from '@/site/lib/cn';

const [insights, letter, send] = homeStories.apply.points;

/** Width of the job post screen on large screens; the legends sit in the margins on either side. */
const SCREEN = 800;

/** A highlighted phrase of the job post, read by the insights. */
function Mark({ kind, children }: { kind: 'must' | 'nice'; children: ReactNode }) {
  return <mark className={cn('rounded-[3px] px-0.5 text-stone-950', kind === 'must' ? 'bg-[#fbe3a8]/70' : 'bg-[#cfe9d8]/80')}>{children}</mark>;
}

/** Acme's logo, drawn here: a fictional company. */
function AcmeLogo() {
  return (
    <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-stone-950">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M12 3L21.5 20H2.5L12 3Z" fill="#fff" />
        <path d="M12 11L16 18H8L12 11Z" fill="#1c1917" />
      </svg>
    </span>
  );
}

/**
 * A legend in the margin, with a line and a pin on the part of the screen it explains (extra-large screens). `reach`
 * is how far into the screen the pin sits, from the screen's edge on the legend's side.
 */
function Legend({ point, side, top, reach }: { point: HomePoint; side: 'left' | 'right'; top: number; reach: number }) {
  const style: CSSProperties = { top, width: `calc(50% - ${SCREEN / 2}px + ${reach}px)`, [side]: 0 };
  return (
    <div className={cn('absolute z-10 hidden items-center xl:flex', side === 'right' && 'flex-row-reverse')} style={style}>
      <Point point={point} className={cn('w-[200px] shrink-0', side === 'left' ? 'pr-4' : 'pl-4')} />
      <span className="home-legend-line" />
      <span className="home-pin" />
    </div>
  );
}

const LOOKING_FOR: ReactNode[] = [
  <>
    <Mark kind="must">5+ years in product design</Mark>, ideally in consumer apps.
  </>,
  <>
    A <Mark kind="must">portfolio of shipped mobile work</Mark> you can walk us through.
  </>,
  <>
    You’re <Mark kind="must">fluent in Figma</Mark> and comfortable prototyping.
  </>,
  <>Clear writing, and the habit of sharing work early.</>,
];

const SIDE_TITLE = 'font-mono text-[11px] tracking-wide text-stone-500 uppercase';

/**
 * Apply (founder, 7 Dec 2026): a realistic job post at Acme, as the app shows it, with its key phrases highlighted,
 * the insights, a cover letter draft and the documents attached. Legends with a line and a pin explain each part.
 * Static, decorative HTML; the legends carry the meaning (and stack under the screen below extra-large widths).
 */
export function ApplyStory() {
  return (
    <Story id="apply" story={homeStories.apply}>
      <div className="relative mx-auto max-w-[1280px]">
        <Legend point={insights} side="left" top={446} reach={130} />
        <Legend point={letter} side="right" top={346} reach={150} />
        <Legend point={send} side="right" top={534} reach={150} />

        <div aria-hidden className="mx-auto overflow-hidden rounded-2xl bg-white text-left shadow-[0_0_0_1px_rgb(44_13_41/0.07),0_24px_60px_rgb(44_13_41/0.07)]" style={{ maxWidth: SCREEN }}>
          <div className="flex flex-wrap items-start gap-4 px-6 pt-7 pb-6 sm:px-8">
            <AcmeLogo />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-stone-500">Acme · Posted 2 days ago</p>
              <p className="mt-0.5 text-[22px] font-semibold tracking-tight text-stone-950 sm:text-[26px]">Senior Product Designer</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {['Paris', 'Hybrid', 'Permanent', '€58-66k'].map((t) => (
                  <span key={t} className="rounded-full bg-stone-100 px-2.5 py-1 text-[12.5px] text-stone-700">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-stone-200 px-3 text-sm text-stone-800">
                <Icon name="bookmark" size={15} />
                Save
              </span>
              <span className="inline-flex h-9 items-center rounded-lg bg-stone-950 px-4 text-sm font-medium text-white">Apply</span>
            </div>
          </div>

          <div className="grid border-t border-stone-200 md:grid-cols-[1fr_272px]">
            <div className="space-y-6 px-6 py-7 text-[14.5px] leading-[1.65] text-stone-600 sm:px-8">
              <section>
                <p className="font-semibold text-stone-950">About Acme</p>
                <p className="mt-1.5">Acme builds the ordering app used by 4,000 independent restaurants across Europe. We’re 40 people, mostly in Paris.</p>
              </section>
              <section>
                <p className="font-semibold text-stone-950">What you’ll do</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  <li>Own the design of the ordering app, from research to shipped screens.</li>
                  <li>Work with a small team of engineers that ships every week.</li>
                  <li>Grow our design system with the two other designers.</li>
                </ul>
              </section>
              <section>
                <p className="font-semibold text-stone-950">What we’re looking for</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {LOOKING_FOR.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </section>
              <section>
                <p className="font-semibold text-stone-950">Nice to have</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  <li>
                    <Mark kind="nice">Experience with design systems</Mark>.
                  </li>
                  <li>
                    <Mark kind="nice">Some motion design</Mark>.
                  </li>
                </ul>
              </section>
            </div>

            <div className="space-y-4 border-t border-stone-200 bg-stone-50/70 px-5 py-6 md:border-t-0 md:border-l">
              <div>
                <p className={SIDE_TITLE}>Insights</p>
                <ul className="mt-2.5 space-y-2 text-[13px] text-stone-700">
                  <li className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-[#f2c14e]" />3 must-haves
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-[#7cc49a]" />2 nice to have
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-stone-400" />
                    Small team, end-to-end ownership
                  </li>
                </ul>
              </div>
              <div className="rounded-xl bg-white p-4 shadow-[0_0_0_1px_rgb(44_13_41/0.07)]">
                <div className="flex items-center justify-between">
                  <p className={SIDE_TITLE}>Cover letter</p>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">Draft</span>
                </div>
                <p className="mt-2.5 text-[13px] leading-[1.6] text-stone-700">
                  Hello Acme team, I’ve spent six years designing mobile products end to end, most recently an ordering flow used by
                  <span className="ml-0.5 inline-block h-[1.05em] w-[1.5px] translate-y-[2px] bg-stone-900 motion-safe:animate-pulse" />
                </p>
              </div>
              <div>
                <p className={SIDE_TITLE}>Attached</p>
                <ul className="mt-2.5 space-y-2">
                  {[
                    { icon: 'pdf' as const, name: 'CV - Camille Aubert', meta: 'PDF · Product Designer (EN)' },
                    { icon: 'upload' as const, name: 'Portfolio - selection 2026', meta: 'Link' },
                    { icon: 'profile' as const, name: 'Profile - Camille Aubert', meta: 'Experience, skills, answers' },
                  ].map((d) => (
                    <li key={d.name} className="flex items-center gap-2.5 rounded-lg bg-white px-2.5 py-2 shadow-[0_0_0_1px_rgb(44_13_41/0.07)]">
                      <span className="flex size-7 items-center justify-center rounded-md bg-stone-100 text-stone-700">
                        <Icon name={d.icon} size={15} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[12.5px] font-medium text-stone-950">{d.name}</span>
                        <span className="block truncate text-[11.5px] text-stone-500">{d.meta}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-8 grid max-w-[800px] gap-6 sm:grid-cols-3 xl:hidden">
          {homeStories.apply.points.map((p) => (
            <div key={p.title} className="flex gap-3">
              <span aria-hidden className="home-pin mt-1.5" />
              <Point point={p} />
            </div>
          ))}
        </div>
      </div>
    </Story>
  );
}
