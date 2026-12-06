import { APPLICATIONS } from '@/site/components/demos/data';
import { HeroBoardScreen } from '@/site/components/demos/HeroBoard';
import { AppWindow } from '@/site/components/demos/parts';

/** The page title, two short lines (founder, 6 Dec 2026). */
const TITLE = ['Your job search,', 'finally in one place.'] as const;

/** The description under the title: the former v4 tagline, two lines. */
const LEAD = ['Find the right offers, apply faster,', 'and prepare your interviews in one space.'] as const;

/**
 * Homepage hero, art direction v4 (founder, 6 Dec 2026): a short two-line title in Exposure (the "Apply" wordmark
 * now sits in the header), then a wide card holding the product interface (the Applications board with demo data).
 * It is also the `#download` anchor. Sizes and positions: `.home-*` in site.css.
 */
export function HomeHero() {
  return (
    <section aria-labelledby="home-title" className="home-hero">
      <h1 id="home-title" className="home-title font-wordmark">
        {TITLE.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h1>
      <p className="home-lead font-mono">
        {LEAD.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
      <div id="download" className="home-card">
        <div aria-hidden inert className="home-card-screen">
          <AppWindow active="applications">
            <HeroBoardScreen apps={APPLICATIONS} mobileColumn="waiting" idPrefix="home" hint={null} />
          </AppWindow>
        </div>
      </div>
    </section>
  );
}
