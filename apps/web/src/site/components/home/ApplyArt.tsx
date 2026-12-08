'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { Attachment01Icon, CheckmarkCircle02Icon, Copy01Icon, Pdf01Icon, SparklesIcon, Tick02Icon } from '@hugeicons/core-free-icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/site/lib/cn';

/**
 * The three Apply mockups (founder, 8 Dec 2026), each a short scene that loops while it is on screen: the offer is
 * read and its insights found, the letter is written, the form fills itself. Nothing mounts or unmounts during a
 * scene (only opacity and colour change), so nothing moves. The server and reduced motion show the last frame.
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

/** Acme's logo, drawn here: a fictional company. */
function AcmeLogo({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary', className)}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M12 3L21.5 20H2.5L12 3Z" fill="#fff" />
        <path d="M12 11L16 18H8L12 11Z" fill="#2b2229" />
      </svg>
    </span>
  );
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
          <AcmeLogo className="row-span-2" />
          <CardTitle className="text-sm font-semibold tracking-tight">Senior Product Designer</CardTitle>
          <CardDescription className="text-xs">Acme · San Francisco · Hybrid</CardDescription>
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
                portfolio of mobile work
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

const LETTER = 'I’ve spent six years designing mobile products end to end, most recently an ordering flow used by 30,000 people a day. Your'.split(' ');

/** Block 2: the letter writes itself from the profile and the offer, a few words at a time. Frames of 140ms. */
export function LetterArt() {
  const frames = LETTER.length + 26;
  const { ref, t } = useScene(frames, 140);
  const words = Math.min(LETTER.length, Math.max(0, t - 4));
  const done = words === LETTER.length;
  return (
    <Card ref={ref} size="sm" className={card}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold tracking-tight">Cover letter</CardTitle>
        <CardDescription className="text-xs">Acme · Senior Product Designer</CardDescription>
        <CardAction>
          {/* Fixed width, so the badge never jumps between its two words. */}
          <Badge variant="secondary" className="w-[76px] justify-center gap-1">
            {!done && <Ico icon={SparklesIcon} className="size-3 text-[#b98a1d] motion-safe:animate-pulse" />}
            {done ? 'Draft' : 'Writing'}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="mb-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Ico icon={CheckmarkCircle02Icon} className="size-3.5 text-[#2f7a4e]" />
          From your profile and the job post
        </p>
        <div className="space-y-2 rounded-xl border border-border p-3 text-[12.5px] leading-[1.6] text-foreground/80">
          <p className={cn('transition-opacity duration-300', t >= 2 ? 'opacity-100' : 'opacity-0')}>Hello Acme team,</p>
          <p>
            {LETTER.map((w, i) => (
              <span key={i} className={cn('transition-opacity duration-200', i < words ? 'opacity-100' : 'opacity-0')}>
                {w}
                {i === words - 1 && <span className="-mr-[1.5px] ml-0.5 inline-block h-[1.05em] w-[1.5px] translate-y-[2px] bg-foreground motion-safe:animate-pulse" />}{' '}
              </span>
            ))}
          </p>
        </div>
      </CardContent>
      <CardFooter className="gap-2 border-t-0 bg-transparent">
        <Button variant="outline" size="sm" tabIndex={-1}>
          <Ico icon={Copy01Icon} />
          Copy
        </Button>
        <Button size="sm" tabIndex={-1} className={cn('ml-auto transition-opacity duration-300', done ? 'opacity-100' : 'opacity-40')}>
          Use this draft
        </Button>
      </CardFooter>
    </Card>
  );
}

/** Block 3: the application form fills itself from the profile, then the documents attach. 14 frames of 550ms. */
export function AutofillArt() {
  const { ref, t } = useScene(14, 550);
  const fields = [
    { k: 'Full name', v: 'Camille Aubert' },
    { k: 'Email', v: 'camille.aubert@mail.com' },
  ];
  const docs = [
    { name: 'CV - Camille Aubert.pdf', meta: 'PDF · 240 KB', icon: Pdf01Icon },
    { name: 'Portfolio - selection 2026', meta: 'Link', icon: Attachment01Icon },
  ];
  return (
    <Card ref={ref} size="sm" className={card}>
      <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-3">
        <AcmeLogo className="row-span-2 size-8 rounded-lg" />
        <CardTitle className="text-sm font-semibold tracking-tight">Apply to Acme</CardTitle>
        <CardDescription className={cn('flex items-center gap-1 text-xs transition-colors duration-500', t >= 8 ? 'text-[#2f7a4e]' : 'text-muted-foreground')}>
          <Ico icon={CheckmarkCircle02Icon} className="size-3.5" />
          {t >= 8 ? 'Filled from your profile' : 'Filling from your profile'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {fields.map((f, i) => (
          <div key={f.k} className="space-y-1">
            <p className="text-[11px] font-medium text-muted-foreground">{f.k}</p>
            <div className="relative">
              <Input readOnly tabIndex={-1} value={t >= 1 + i * 2 ? f.v : ''} className="h-8 rounded-lg bg-muted/60 pr-8 text-[12.5px] md:text-[12.5px]" />
              <Ico icon={Tick02Icon} className={cn('absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#2f8a57] transition-opacity duration-300', t >= 2 + i * 2 ? 'opacity-100' : 'opacity-0')} />
            </div>
          </div>
        ))}
        <p className="pt-1 text-[11px] font-medium text-muted-foreground">Attachments</p>
        <ul className="space-y-1.5">
          {docs.map((d, i) => (
            <li key={d.name} className={cn('flex items-center gap-2.5 rounded-lg border border-border px-2.5 py-2', fade, shown(t >= 5 + i))}>
              <span className="flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <Ico icon={d.icon} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium text-foreground">{d.name}</span>
                <span className="block text-[10.5px] text-muted-foreground">{d.meta}</span>
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
