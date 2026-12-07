import type { ReactNode } from 'react';
import type { HomeStory } from '@/site/content/home';

export type StoryTone = 'find' | 'apply' | 'track' | 'prepare' | 'tools';

/**
 * One home section after the hero (founder, 7 Dec 2026, modelled on Notion's home but lighter): a big Exposure title
 * and a Geist Mono lead, a visual on its own soft colour wash (`.home-story-art` in site.css), then three short columns.
 * One idea per section: the sections must not repeat each other.
 */
export function Story({ id, story, tone, children }: { id: string; story: HomeStory; tone: StoryTone; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="px-(--gutter) pt-(--section-xl)">
      <div className="mx-auto max-w-page">
        <div className="mx-auto max-w-[820px] text-center">
          <h2 id={`${id}-title`} className="font-display text-balance text-display-md text-stone-950">
            {story.title}
          </h2>
          <p className="home-section-lead font-mono mx-auto mt-5 max-w-[600px] text-balance">{story.lead}</p>
        </div>
        <div className="home-story-art mx-auto mt-10 max-w-[1120px] sm:mt-12" data-tone={tone}>
          {children}
        </div>
        <ul className="mx-auto mt-8 grid max-w-[1120px] gap-6 sm:mt-10 md:grid-cols-3 md:gap-8">
          {story.columns.map((c) => (
            <li key={c.title}>
              <h3 className="text-lg tracking-tight text-stone-950">{c.title}</h3>
              <p className="text-body mt-1.5 leading-[1.55] text-pretty text-stone-600">{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A small brand logo tile (Brandfetch), with the name's first letter underneath in case the logo fails to load. */
export function BrandMark({ name, src, size = 'size-9' }: { name: string; src: string; size?: string }) {
  return (
    <span aria-hidden className={`relative flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-stone-100 text-sm text-stone-600`}>
      {name[0]}
      <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${src})` }} />
    </span>
  );
}
