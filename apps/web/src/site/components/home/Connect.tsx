import { HugeiconsIcon } from '@hugeicons/react';
import { FilterHorizontalIcon } from '@hugeicons/core-free-icons';
import { BrandMark, Story } from './Story';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { brandIconUrl } from '@/lib/brandfetch';
import { homeSections, homeStories } from '@/site/content/home';

const boards = homeSections.boards.items;

/** The board icons: 52px squares, 12px apart. The funnel's lines start at the middle of each one. */
const ROW = 52;
const GAP = 12;
const HEIGHT = boards.length * ROW + (boards.length - 1) * GAP;
const MID = HEIGHT / 2;

/** A loose stack, not a straight column (founder, 7 Dec 2026): each icon shifted and tilted a little. */
const OFFSET = [0, 52, 18, 70, 30, 84, 6, 44];
const TILT = [-6, 5, -3, 8, -5, 4, -8, 3];
const SPREAD = Math.max(...OFFSET);

const domain = (name: string) => boards.find((b) => b.name === name)?.domain ?? '';

/** Sample results: well-known companies with their Brandfetch icons (founder, 7 Dec 2026). Illustrative offers, not real
 * listings. The same offer found on two boards shows up once, with both sources. */
const RESULTS = [
  { company: 'Airbnb', domain: 'airbnb.com', title: 'Senior Product Designer', meta: 'London · Hybrid', sources: ['LinkedIn', 'Glassdoor'], fresh: true },
  { company: 'Nothing', domain: 'nothing.tech', title: 'Product Designer, Software', meta: 'London · On-site', sources: ['LinkedIn'], fresh: true },
  { company: 'Spotify', domain: 'spotify.com', title: 'Product Designer, Mobile', meta: 'Stockholm · Hybrid', sources: ['Indeed', 'LinkedIn'], fresh: true },
  { company: 'Meta', domain: 'meta.com', title: 'Product Designer, Messenger', meta: 'New York · Hybrid', sources: ['Glassdoor'], fresh: true },
  { company: 'Figma', domain: 'figma.com', title: 'Product Designer, Design Systems', meta: 'Remote · Europe', sources: ['Welcome to the Jungle'] },
  { company: 'Revolut', domain: 'revolut.com', title: 'Lead Product Designer', meta: 'Paris · Remote', sources: ['Welcome to the Jungle', 'HelloWork'] },
];

const CRITERIA = ['Product Designer', 'Europe · US', 'Full-time', 'Hybrid or remote'];

/**
 * Connect your job boards (founder, 7 Dec 2026): a funnel. The job boards one under the other on the left, lines
 * that run from each of them into a single list of results on the right. No text around them (founder, 7 Dec 2026):
 * the title and lead carry the meaning. The boards are their icons alone, in tilted rounded squares; names for
 * screen readers. The results are a shadcn/ui card, drawn as a still picture.
 */
export function Connect() {
  return (
    <Story id="connect" story={homeStories.connect}>
      <div className="mx-auto grid max-w-[1120px] items-center gap-10 lg:grid-cols-[var(--col)_minmax(64px,1fr)_580px] lg:gap-0" style={{ ['--col' as string]: `${ROW + SPREAD}px` }}>
        <div>
          <ul aria-label="Job boards" className="flex flex-wrap gap-2 sm:gap-3 lg:flex-col">
            {boards.map((b, i) => (
              <li key={b.domain} title={b.name} className="relative w-fit lg:ml-(--x)" style={{ ['--x' as string]: `${OFFSET[i % OFFSET.length]}px` }}>
                <span
                  className="block size-[52px] overflow-hidden rounded-[14px] bg-white shadow-[0_0_0_1px_rgb(44_13_41/0.08),0_6px_16px_rgb(44_13_41/0.08)]"
                  style={{ transform: `rotate(${TILT[i % TILT.length]}deg)` }}
                >
                  <BrandMark src={brandIconUrl(b.domain)} className="size-full object-cover" />
                </span>
                <span className="sr-only">{b.name}</span>
                {/* The start of the funnel's line, from the icon to the edge of the column. */}
                <span aria-hidden className="home-funnel-lead absolute top-1/2 left-full hidden lg:block" style={{ width: SPREAD - OFFSET[i % OFFSET.length] }} />
              </li>
            ))}
          </ul>
        </div>

        <svg aria-hidden className="home-funnel hidden w-full lg:block" viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" style={{ height: HEIGHT }}>
          {boards.map((b, i) => {
            const y = i * (ROW + GAP) + ROW / 2;
            return <path key={b.domain} d={`M0 ${y} C 55 ${y}, 45 ${MID}, 100 ${MID}`} />;
          })}
        </svg>

        <div aria-hidden inert className="min-w-0">
          <Card size="sm" className="gap-0 rounded-2xl py-0 text-left data-[size=sm]:gap-0 data-[size=sm]:py-0 shadow-[0_16px_40px_rgb(44_13_41/0.08)] ring-foreground/[0.06]">
            <CardHeader className="px-5 py-4">
              <CardTitle className="text-sm font-semibold tracking-tight">Job offers</CardTitle>
              <CardDescription className="text-xs">{RESULTS.filter((r) => r.fresh).length} new today · from {boards.length} boards</CardDescription>
              <CardAction>
                <Button variant="outline" size="xs" tabIndex={-1}>
                  <HugeiconsIcon icon={FilterHorizontalIcon} size={12} strokeWidth={1.8} />
                  Filters
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5 border-y border-border bg-muted/40 px-5 py-3">
              {CRITERIA.map((c) => (
                <Badge key={c} variant="outline" className="h-6 bg-background px-2.5 text-[11.5px] font-medium">
                  {c}
                </Badge>
              ))}
              <Badge variant="outline" className="h-6 bg-background px-2.5 text-[11.5px] font-medium text-muted-foreground line-through">
                Agencies
              </Badge>
            </CardContent>
            <ul className="px-2.5 py-2.5">
              {RESULTS.map((r) => (
                <li key={r.title} className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 first:bg-muted/60">
                  <span className="size-10 shrink-0 overflow-hidden rounded-[10px] bg-muted ring-1 ring-foreground/[0.06]">
                    <BrandMark src={brandIconUrl(r.domain)} className="size-full object-cover" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <span className="min-w-0 truncate">{r.title}</span>
                      {r.fresh && <Badge className="h-[18px] shrink-0 px-1.5 text-[10px]">New</Badge>}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {r.company} · {r.meta}
                    </p>
                  </div>
                  <span className="flex shrink-0 -space-x-1.5">
                    {r.sources.map((src) => (
                      <BrandMark key={src} src={brandIconUrl(domain(src))} className="size-6 rounded-[6px] object-cover ring-2 ring-white" />
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </Story>
  );
}
