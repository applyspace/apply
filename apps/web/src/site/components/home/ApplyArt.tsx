'use client';

import { KeepPortfolio } from '@/site/components/ui/KeepPortfolio';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { Attachment01Icon, CheckmarkCircle02Icon, Pdf01Icon, PlusSignIcon, SparklesIcon, Tick02Icon } from '@hugeicons/core-free-icons';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/site/lib/cn';
import { brandIconUrl } from '@/lib/brandfetch';
import { BrandMark } from './Story';

/**
 * The three Apply mockups, each a short scene that loops while it is on screen: the offer is
 * read and its insights found, you write the letter with suggestions beside it, the form fills itself. Nothing mounts
 * or unmounts during a scene (only opacity and colour change), so nothing moves. The server and reduced motion show
 * the last frame.
 */
function useScene(frames: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(frames - 1);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        // Each time it comes on screen, the scene starts from its first frame.
        if (e.isIntersecting) setT(0);
        setOn(e.isIntersecting);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => setT((x) => (x + 1) % frames), ms);
    return () => window.clearInterval(id);
  }, [on, frames, ms]);
  return { ref, t };
}

const fade = 'transition-[opacity,translate] duration-500 ease-out';
const shown = (v: boolean) => (v ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1');

const Ico = ({ icon, className }: { icon: IconSvgElement; className?: string }) => <HugeiconsIcon icon={icon} size={14} strokeWidth={1.8} className={className} />;

/** Airbnb's logo from Brandfetch, like every company in the demos. */
function AirbnbLogo({ className }: { className?: string }) {
  return <BrandMark src={brandIconUrl('airbnb.com')} className={cn('size-9 rounded-xl object-cover', className)} />;
}

/** The cards are the website's shadcn/ui components (components/ui), drawn as still pictures: nothing in them works. */
const card = 'gap-4 rounded-2xl py-4 shadow-[0_12px_32px_rgb(44_13_41/0.08)] ring-foreground/[0.06]';

function Mark({ kind, on, children }: { kind: 'must' | 'nice'; on: boolean; children: ReactNode }) {
  return (
    <mark className={cn('rounded-[4px] px-1 py-px text-foreground transition-colors duration-500', !on ? 'bg-transparent' : kind === 'must' ? 'bg-[#fbe3a8]' : 'bg-[#d3ecdc]')}>
      {children}
    </mark>
  );
}

/** Block 1: the post is read line by line, its key phrases light up, then the insights come in. 14 frames of 550ms. */
export function OfferArt() {
  const { ref, t } = useScene(14, 550);
  const scanning = t >= 1 && t <= 5;
  return (
    <div ref={ref}>
      <Card size="sm" className={card}>
        <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-3">
          <AirbnbLogo className="row-span-2" />
          <CardTitle className="text-sm font-semibold tracking-tight">Senior Product Designer</CardTitle>
          <CardDescription className="text-xs"><span translate="no">Airbnb</span> · San Francisco · Hybrid</CardDescription>
        </CardHeader>
        <CardContent className="relative text-[12.5px] leading-[1.6] text-muted-foreground">
          {/* The reading line, sweeping down the requirements. */}
          <span
            aria-hidden
            className={cn('pointer-events-none absolute inset-x-3 top-[18px] h-6 rounded-md bg-gradient-to-b from-transparent via-[#e9dff7]/70 to-transparent transition-[transform,opacity] duration-500 ease-linear', scanning ? 'opacity-100' : 'opacity-0')}
            style={{ transform: `translateY(${Math.min(4, Math.max(0, t - 1)) * 24}px)` }}
          />
          <p className="font-medium text-foreground">What we’re looking for</p>
          <ul className="mt-1.5 space-y-1.5">
            <li>
              <Mark kind="must" on={t >= 2}>
                5+ years in product design
              </Mark>
            </li>
            <li>
              A <Mark kind="must" on={t >= 3}>
                <KeepPortfolio text="portfolio of mobile work" />
              </Mark>
            </li>
            <li>
              <Mark kind="nice" on={t >= 4}>
                Design systems
              </Mark>{' '}
              are a plus
            </li>
            <li>Clear writing, sharing work early</li>
          </ul>
        </CardContent>
      </Card>
      <Card size="sm" className={cn(card, fade, shown(t >= 6), 'relative -mt-3.5 -mr-3 ml-auto w-[66%] gap-2.5 py-3.5 data-[size=sm]:gap-2.5 data-[size=sm]:py-3.5')}>
        <CardHeader className="flex items-center gap-1.5">
          <Ico icon={SparklesIcon} className="text-[#b98a1d]" />
          <CardTitle className="text-xs font-semibold">Insights</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-1.5">
          <Badge className={cn('bg-[#fbe3a8] text-[#6b4d05]', fade, shown(t >= 7))}>2 must-haves</Badge>
          <Badge className={cn('bg-[#d3ecdc] text-[#1f5f3d]', fade, shown(t >= 8))}>1 nice to have</Badge>
          <Badge variant="secondary" className={cn(fade, shown(t >= 9))}>
            Small team
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * The letter as you write it: the cover letter is a writing assistant, not a generator. The words
 * are yours; one suggestion goes in where the caret is, then you go on. `at` is the frame a piece shows from.
 */
const LETTER: { text: string; at: number; inserted?: boolean }[] = [
  { text: 'I’ve designed mobile products for six years,', at: 0 },
  { text: 'most', at: 2 },
  { text: 'recently', at: 4 },
  { text: 'an ordering flow used by 30,000 people a day', at: 12, inserted: true },
  { text: '.', at: 18 },
  { text: 'Your', at: 20 },
];
/** Beside the letter: the offer's must-haves and your own experience. The second one goes into the letter. */
const SUGGESTIONS = [
  { label: 'Must-have', text: 'Portfolio of mobile work', dot: 'bg-[#e8b93f]', at: 7 },
  { label: 'From your experience', text: 'Ordering flow, 30,000 users', dot: 'bg-[#E2B8FF]', at: 8, picked: true },
];
const PRESS = 10;
const INSERT = 12;
const SETTLE = 16;

/**
 * Block 2: you write, mid-sentence, the caret at the end of your words; the suggestions come in beside the letter, one
 * is picked and goes in, lit for a moment, and you write on. 28 frames of 300ms.
 */
export function LetterArt() {
  const { ref, t } = useScene(28, 300);
  // The caret follows the last piece shown.
  const last = LETTER.reduce((n, p, i) => (t >= p.at ? i : n), 0);
  return (
    <div ref={ref}>
      <Card size="sm" className={cn(card, 'gap-3 data-[size=sm]:gap-3')}>
        <CardHeader>
          <CardTitle className="text-sm font-semibold tracking-tight">Cover letter</CardTitle>
          <CardDescription className="text-xs"><span translate="no">Airbnb</span> · Senior Product Designer</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 rounded-xl border border-border p-3 text-[12.5px] leading-[1.6] text-foreground/80">
            <p>Hello <span translate="no">Airbnb</span> team,</p>
            <p>
              {LETTER.map((p, i) => (
                <span key={p.text} className={cn('transition-opacity duration-200', t >= p.at ? 'opacity-100' : 'opacity-0')}>
                  {i > 0 && p.text !== '.' && ' '}
                  {/* The caret is this piece's ::after, so it follows the end of its last line and takes no room. */}
                  <span
                    className={cn(
                      'rounded-[4px] transition-colors duration-500',
                      p.inserted && t >= INSERT && t < SETTLE ? 'bg-[#E2B8FF]/55' : 'bg-transparent',
                      i === last && "after:ml-px after:-mr-[2.5px] after:inline-block after:h-[1.05em] after:w-[1.5px] after:translate-y-[2px] after:bg-foreground after:content-[''] motion-safe:after:animate-pulse",
                    )}
                  >
                    {p.text}
                  </span>
                </span>
              ))}
            </p>
          </div>
        </CardContent>
      </Card>
      <Card size="sm" className={cn(card, fade, shown(t >= 6), 'relative -mt-3.5 -mr-3 ml-auto w-[88%] gap-2 py-3 data-[size=sm]:gap-2 data-[size=sm]:py-3')}>
        <CardHeader className="flex items-center gap-1.5">
          <Ico icon={SparklesIcon} className="text-[#b98a1d]" />
          <CardTitle className="text-xs font-semibold">Suggestions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5">
          {SUGGESTIONS.map((g) => {
            const pressed = g.picked && t >= PRESS && t < INSERT;
            const added = g.picked && t >= INSERT;
            return (
              <div key={g.label} className={cn('relative rounded-lg border px-2.5 py-1.5 transition-[opacity,translate,background-color,border-color] duration-500 ease-out', shown(t >= g.at), pressed ? 'border-foreground/15 bg-muted' : 'border-border bg-transparent')}>
                <span className="flex items-center gap-1.5 pr-6 text-[10.5px] text-muted-foreground">
                  <span aria-hidden className={cn('size-1.5 rounded-full', g.dot)} />
                  {g.label}
                </span>
                <span className="block truncate text-[12px] font-medium text-foreground"><KeepPortfolio text={g.text} /></span>
                <span className={cn('absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-md transition-colors duration-300', added ? 'bg-[#d3ecdc] text-[#1f5f3d]' : 'bg-muted text-muted-foreground')}>
                  <Ico icon={PlusSignIcon} className={cn('absolute size-3 transition-opacity duration-300', added ? 'opacity-0' : 'opacity-100')} />
                  <Ico icon={Tick02Icon} className={cn('absolute size-3 transition-opacity duration-300', added ? 'opacity-100' : 'opacity-0')} />
                </span>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Block 3: the application form fills itself from the profile, the cover letter included, then
 * the documents attach. 14 frames of 550ms.
 */
export function AutofillArt() {
  const { ref, t } = useScene(14, 550);
  const fields = [
    { k: 'Full name', v: 'John Doe' },
    { k: 'Email', v: 'john.doe@mail.com' },
    { k: 'Cover letter', v: 'Hello Airbnb team, I’ve designed mobile products for six years, most recently an ordering flow…' },
  ];
  const docs = [
    { name: 'CV - John Doe.pdf', meta: 'PDF · 240 KB', icon: Pdf01Icon },
    { name: 'Portfolio - selection 2026', meta: 'Link', icon: Attachment01Icon },
  ];
  return (
    <Card ref={ref} size="sm" className={card}>
      <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-3">
        <AirbnbLogo className="row-span-2 size-8 rounded-lg" />
        <CardTitle className="text-sm font-semibold tracking-tight">Apply to <span translate="no">Airbnb</span></CardTitle>
        <CardDescription className={cn('flex items-center gap-1 text-xs transition-colors duration-500', t >= 9 ? 'text-[#2f7a4e]' : 'text-muted-foreground')}>
          <Ico icon={CheckmarkCircle02Icon} className="size-3.5" />
          {t >= 9 ? 'Filled from your profile' : 'Filling from your profile'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {fields.map((f, i) => (
          <div key={f.k} className="space-y-0.5">
            <p className="text-[11px] font-medium text-muted-foreground">{f.k}</p>
            <div className="relative">
              <Input readOnly tabIndex={-1} value={t >= 1 + i * 2 ? f.v : ''} className="h-7 rounded-lg bg-muted/60 pr-8 text-[12.5px] text-ellipsis md:text-[12.5px]" />
              <Ico icon={Tick02Icon} className={cn('absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#2f8a57] transition-opacity duration-300', t >= 2 + i * 2 ? 'opacity-100' : 'opacity-0')} />
            </div>
          </div>
        ))}
        <ul className="space-y-1.5 pt-1">
          {docs.map((d, i) => (
            <li key={d.name} className={cn('flex items-center gap-2.5 rounded-lg border border-border px-2.5 py-1.5', fade, shown(t >= 7 + i))}>
              <span className="flex size-6 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <Ico icon={d.icon} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium text-foreground" translate="no">{d.name}</span>
                <span className="block text-[10.5px] text-muted-foreground">{d.meta}</span>
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
