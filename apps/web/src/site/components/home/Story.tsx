import type { ReactNode } from 'react';
import type { HomePoint, HomeStory } from '@/site/content/home';
import { cn } from '@/site/lib/cn';

/**
 * One home section after the hero (founder, 7 Dec 2026): a centred Exposure title and Geist Mono lead, then the
 * visual, laid out freely (left and right). No coloured frames, no columns of text under the visual.
 */
export function Story({ id, story, children, className }: { id: string; story: HomeStory; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('px-(--gutter) pt-(--section-xl)', className)}>
      <div className="mx-auto max-w-page">
        <div className="mx-auto max-w-[720px] text-center">
          <h2 id={`${id}-title`} className="home-story-title font-display text-balance text-stone-950">
            {story.title}
          </h2>
          <p className="home-section-lead font-mono mx-auto mt-5 max-w-[600px] text-balance">{story.lead}</p>
        </div>
        <div className="mt-12 sm:mt-16">{children}</div>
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

/** The three points of a section stacked beside its screen (Track, Prepare). */
export function PointList({ points }: { points: HomePoint[] }) {
  return (
    <ol className="grid gap-6 sm:grid-cols-3 lg:grid-cols-1 lg:gap-0">
      {points.map((p, i) => (
        <li key={p.title} className="flex gap-3.5 lg:border-t lg:border-stone-200 lg:py-6 lg:first:border-t-0 lg:first:pt-0">
          <span aria-hidden className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-stone-950 font-mono text-[11px] text-white">
            {i + 1}
          </span>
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
export function BrandMark({ src, className }: { src: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- remote SVG/WebP logos from Brandfetch's CDN, tiny and decorative
  return <img src={src} alt="" loading="lazy" decoding="async" className={cn('size-9 shrink-0 object-contain', className)} />;
}
