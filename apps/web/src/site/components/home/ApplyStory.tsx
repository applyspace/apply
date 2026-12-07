import type { ReactNode } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { Attachment01Icon, CheckmarkCircle02Icon, Copy01Icon, Pdf01Icon, SparklesIcon, Tick02Icon } from '@hugeicons/core-free-icons';
import { Point, Story } from './Story';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { homeStories } from '@/site/content/home';
import { cn } from '@/site/lib/cn';

const [insights, letter, send] = homeStories.apply.points;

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

function Mark({ kind, children }: { kind: 'must' | 'nice'; children: ReactNode }) {
  return <mark className={cn('rounded-[4px] px-1 py-px text-foreground', kind === 'must' ? 'bg-[#fbe3a8]' : 'bg-[#d3ecdc]')}>{children}</mark>;
}

/** Block 1: the job post with its key phrases highlighted, and the insights read from it. */
function OfferArt() {
  return (
    <div className="relative">
      <Card size="sm" className={card}>
        <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-3">
          <AcmeLogo className="row-span-2" />
          <CardTitle className="text-sm font-semibold tracking-tight">Senior Product Designer</CardTitle>
          <CardDescription className="text-xs">Acme · Paris · Hybrid</CardDescription>
        </CardHeader>
        <CardContent className="text-[12.5px] leading-[1.6] text-muted-foreground">
          <p className="font-medium text-foreground">What we’re looking for</p>
          <ul className="mt-1.5 space-y-1.5">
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
        </CardContent>
      </Card>
      <Card size="sm" className={cn(card, 'absolute top-[200px] -right-3 w-[66%] gap-2.5 py-3.5 data-[size=sm]:gap-2.5 data-[size=sm]:py-3.5')}>
        <CardHeader className="flex items-center gap-1.5">
          <Ico icon={SparklesIcon} className="text-[#b98a1d]" />
          <CardTitle className="text-xs font-semibold">Insights</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-1.5">
          <Badge className="bg-[#fbe3a8] text-[#6b4d05]">2 must-haves</Badge>
          <Badge className="bg-[#d3ecdc] text-[#1f5f3d]">1 nice to have</Badge>
          <Badge variant="secondary">Small team</Badge>
        </CardContent>
      </Card>
    </div>
  );
}

/** Block 2: the cover letter being written, from the profile and the offer. */
function LetterArt() {
  return (
    <Card size="sm" className={card}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold tracking-tight">Cover letter</CardTitle>
        <CardDescription className="text-xs">Acme · Senior Product Designer</CardDescription>
        <CardAction>
          <Badge variant="secondary">Draft</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-1 rounded-full bg-muted p-1">
          {['Warm', 'Concise', 'English'].map((t, i) => (
            <span key={t} className={cn('flex-1 rounded-full py-1 text-center text-[11.5px] font-medium', i === 0 ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground')}>
              {t}
            </span>
          ))}
        </div>
        <div className="space-y-2 rounded-xl border border-border p-3 text-[12.5px] leading-[1.6] text-foreground/80">
          <p>Hello Acme team,</p>
          <p>
            I’ve spent six years designing mobile products end to end, most recently an ordering flow used by 30,000 people a day. Your
            <span className="ml-0.5 inline-block h-[1.05em] w-[1.5px] translate-y-[2px] bg-foreground motion-safe:animate-pulse" />
          </p>
        </div>
      </CardContent>
      <CardFooter className="gap-2 border-t-0 bg-transparent">
        <Button variant="outline" size="sm" tabIndex={-1}>
          <Ico icon={Copy01Icon} />
          Copy
        </Button>
        <Button size="sm" tabIndex={-1} className="ml-auto">
          Use this draft
        </Button>
      </CardFooter>
    </Card>
  );
}

/** Block 3: the application form, filled in from the profile, with the documents attached. */
function AutofillArt() {
  const fields = [
    { k: 'Full name', v: 'Camille Aubert' },
    { k: 'Email', v: 'camille.aubert@mail.com' },
  ];
  const docs = [
    { name: 'CV - Camille Aubert.pdf', meta: 'PDF · 240 KB', icon: Pdf01Icon },
    { name: 'Portfolio - selection 2026', meta: 'Link', icon: Attachment01Icon },
  ];
  return (
    <Card size="sm" className={card}>
      <CardHeader className="grid-cols-[auto_1fr] items-center gap-x-3">
        <AcmeLogo className="row-span-2 size-8 rounded-lg" />
        <CardTitle className="text-sm font-semibold tracking-tight">Apply to Acme</CardTitle>
        <CardDescription className="flex items-center gap-1 text-xs text-[#2f7a4e]">
          <Ico icon={CheckmarkCircle02Icon} className="size-3.5" />
          Filled from your profile
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {fields.map((f) => (
          <div key={f.k} className="space-y-1">
            <p className="text-[11px] font-medium text-muted-foreground">{f.k}</p>
            <div className="relative">
              <Input readOnly tabIndex={-1} value={f.v} className="h-8 rounded-lg bg-muted/60 pr-8 text-[12.5px] md:text-[12.5px]" />
              <Ico icon={Tick02Icon} className="absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#2f8a57]" />
            </div>
          </div>
        ))}
        <p className="pt-1 text-[11px] font-medium text-muted-foreground">Attachments</p>
        <ul className="space-y-1.5">
          {docs.map((d) => (
            <li key={d.name} className="flex items-center gap-2.5 rounded-lg border border-border px-2.5 py-2">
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

const BLOCKS = [
  { point: insights, art: <OfferArt /> },
  { point: letter, art: <LetterArt /> },
  { point: send, art: <AutofillArt /> },
];

/**
 * Apply (founder, 7 Dec 2026): three blocks, the job post with its insights, the cover letter being written, and the
 * application filled in with the documents attached. Each block is a shadcn/ui card on a quiet neutral panel, with its
 * point written underneath. Still pictures: the points carry the meaning.
 */
export function ApplyStory() {
  return (
    <Story id="apply" story={homeStories.apply} align="left">
      <ul className="mx-auto grid max-w-[1180px] gap-6 md:grid-cols-3 md:gap-5">
        {BLOCKS.map((b) => (
          <li key={b.point.title}>
            <div aria-hidden inert className="home-apply-panel">
              {b.art}
            </div>
            <Point point={b.point} className="mt-4 px-1" />
          </li>
        ))}
      </ul>
    </Story>
  );
}
