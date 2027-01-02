import { APPLICATIONS } from '@/site/components/demos/data';
import { HeroBoardScreen } from '@/site/components/demos/HeroBoard';
import { AppWindow } from '@/site/components/demos/parts';
import { AlphaForm } from '@/site/components/alpha/AlphaForm';
import { ui } from '@/site/content/ui';
import type { Locale } from '@/site/lib/i18n';

/** The page title, two short lines. */
const TITLE = ['The calm way', 'to find your next job.'] as const;

/** The description under the title: the former v4 tagline, two lines. */
const LEAD = ['Offers from all your sources, faster applications,', 'clear tracking and interview prep.'] as const;

/**
 * Homepage hero, art direction v4: a short two-line title in Exposure (the "Apply" wordmark
 * now sits in the header), then a wide card holding the product interface (the Applications board with demo data).
 * It is also the `#download` anchor. Sizes and positions: `.home-*` in site.css.
 */
export function HomeHero({ locale }: { locale: Locale }) {
  return (
    <section aria-labelledby="home-title" className="home-hero">
      <h1 id="home-title" className="home-title px-(--gutter) font-wordmark">
        {TITLE.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h1>
      <p className="home-lead px-(--gutter) font-mono text-balance">
        {/* Two set lines from sm on; on phones the lead wraps freely instead of breaking mid-sentence (S11). */}
        {LEAD.map((line, i) => (
          <span key={line} className="sm:block">
            {i > 0 && <span className="sm:hidden"> </span>}
            {line}
          </span>
        ))}
      </p>
      <div className="home-actions px-(--gutter)">
        <AlphaForm labels={ui[locale].alpha} placement="hero" anchor />
      </div>
      <div id="download" className="home-card">
        {/* A still picture of the product (not interactive), a true 16:9 window from sm on. */}
        <div role="img" aria-label="The Applications board in Apply, with demo applications in Waiting, Interviewing and Offer received">
          <div inert className="pointer-events-none select-none">
            <AppWindow active="applications" className="sm:aspect-video">
              <HeroBoardScreen apps={APPLICATIONS} mobileColumn="waiting" idPrefix="hero" hint={null} />
            </AppWindow>
          </div>
        </div>
      </div>
    </section>
  );
}
