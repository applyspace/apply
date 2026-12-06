import { APPLICATIONS } from '@/site/components/demos/data';
import { HeroBoardScreen } from '@/site/components/demos/HeroBoard';
import { AppWindow } from '@/site/components/demos/parts';

/** The two lines under the wordmark, as written in the founder's v4 capture. */
const TAGLINE = ['Find the right offers, apply faster,', 'and prepare your interviews in one space.'] as const;

/**
 * Homepage hero, art direction v4 (founder, 6 Dec 2026): the tagline as the page title in Exposure (the "Apply" wordmark
 * now sits in the header), then a wide card holding the product interface (the Applications board with demo data).
 * It is also the `#download` anchor. Sizes and positions: `.home-*` in site.css.
 */
export function HomeHero() {
  return (
    <section aria-labelledby="home-title" className="home-hero">
      <h1 id="home-title" className="home-title font-wordmark">
        {TAGLINE.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h1>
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
