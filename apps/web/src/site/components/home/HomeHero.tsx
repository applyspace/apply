import { BetaForm } from './BetaForm';
import { APPLICATIONS } from '@/site/components/demos/data';
import { HeroBoardScreen } from '@/site/components/demos/HeroBoard';
import { AppWindow } from '@/site/components/demos/parts';

/** The two lines under the wordmark, as written in the founder's v4 capture. */
const TAGLINE = ['Find the right offers, apply faster,', 'and prepare your interviews in one space.'] as const;

/**
 * Beta home, art direction v4 (founder capture, Oct 2026; beta scope, Dec 2026): the wordmark as the page title, the
 * tagline, the "Join the beta" email form, and a card holding the product interface (the Applications board with demo
 * data) that runs off the bottom of the first screen. Sizes and positions: `.home-*` in site.css.
 */
export function HomeHero({ locale }: { locale: string }) {
  return (
    <section aria-labelledby="home-title" className="home-hero">
      <h1 id="home-title" className="home-wordmark font-wordmark">
        Apply.
      </h1>
      <p className="home-tagline font-mono">
        {TAGLINE.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
      <BetaForm locale={locale} />
      <div className="home-card">
        <div aria-hidden inert className="home-card-screen">
          <AppWindow active="applications">
            <HeroBoardScreen apps={APPLICATIONS} mobileColumn="waiting" idPrefix="home" hint={null} />
          </AppWindow>
        </div>
      </div>
    </section>
  );
}
