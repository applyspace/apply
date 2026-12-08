import type { CSSProperties, ReactNode } from 'react';
import type { HomePoint, HomeStory } from '@/site/content/home';
import { cn } from '@/site/lib/cn';

/**
 * One home section after the hero (founder, 7 Dec 2026): a centred Exposure title and Geist Mono lead, then the
 * visual, laid out freely (left and right). No coloured frames, no columns of text under the visual. `align="left"`
 * or `"right"` puts the title and a one-line lead on that side (founder, 7 Dec 2026: after Connect, the sections
 * alternate left and right). `width` matches the header box to the content below it.
 */
export function Story({
  id,
  story,
  children,
  className,
  align = 'center',
  width = 1180,
  eyebrow,
  bare = false,
}: {
  id: string;
  story: HomeStory;
  children: ReactNode;
  className?: string;
  align?: 'center' | 'left' | 'right';
  width?: number;
  /** Small mono caps label above the title. */
  eyebrow?: string;
  /** Only the visual, no header: the product pages (/product/<area>) reuse the home visuals under their own hero. */
  bare?: boolean;
}) {
  const side = align !== 'center';
  if (bare)
    return (
      <section id={id} aria-label={story.title} className={cn('px-(--gutter)', className)}>
        <div className="mx-auto max-w-page">{children}</div>
      </section>
    );
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('px-(--gutter) pt-(--section-home)', className)}>
      <div className="mx-auto max-w-page">
        <div className={cn('mx-auto', side ? 'max-w-(--w)' : 'max-w-[720px] text-center', align === 'right' && 'text-right')} style={side ? { ['--w' as string]: `${width}px` } : undefined}>
          {eyebrow && <p className="mb-5 font-mono text-xs font-medium tracking-[0.12em] text-stone-600 uppercase">{eyebrow}</p>}
          <h2 id={`${id}-title`} className="home-story-title font-display text-balance text-stone-950">
            {story.title}
          </h2>
          {story.lead && <p className={cn('home-section-lead font-mono mt-5', side ? 'text-pretty lg:whitespace-nowrap' : 'mx-auto max-w-[600px] text-balance')}>{story.lead}</p>}
        </div>
        {/* Without a lead, the visual's own control (Track's view switch) stands in its place, right under the title. */}
        <div className={story.lead ? 'mt-12 sm:mt-16' : 'mt-8'}>{children}</div>
      </div>
    </section>
  );
}

/** A point written next to the part of the visual it explains. */
export function Point({ point, className }: { point: HomePoint; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[15px] font-medium tracking-tight text-stone-950">{point.title}</p>
      <p className="mt-1 text-sm leading-[1.5] text-pretty text-stone-600">{point.text}</p>
    </div>
  );
}

/** The three points of a section stacked beside its screen (Track, Prepare), with no numbers (founder, 7 Dec 2026). */
export function PointList({ points }: { points: HomePoint[] }) {
  return (
    <ol className="grid gap-6 sm:grid-cols-3 lg:grid-cols-1 lg:gap-0">
      {points.map((p) => (
        <li key={p.title} className="lg:border-t lg:border-stone-200 lg:py-6 lg:first:border-t-0 lg:first:pt-0">
          <Point point={p} />
        </li>
      ))}
    </ol>
  );
}

/**
 * A brand logo (Brandfetch) as a plain image, contained in its box: no letter underneath, so a transparent mark
 * shows on the box's own background and nothing is cropped.
 */
export function BrandMark({ src, className, style }: { src: string; className?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- remote SVG/WebP logos from Brandfetch's CDN, tiny and decorative
  return <img src={src} alt="" loading="lazy" decoding="async" className={cn('size-9 shrink-0 object-contain', className)} style={style} />;
}
