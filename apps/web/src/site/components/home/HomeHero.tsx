import { APPLICATIONS } from '@/site/components/demos/data';
import { HeroBoardScreen } from '@/site/components/demos/HeroBoard';
import { DemoIsland } from '@/site/components/demos/DemoIsland';
import { AppWindow } from '@/site/components/demos/parts';
import { downloadHref } from '@/site/lib/links';

/** The page title, two short lines (founder, 6 Dec 2026). */
const TITLE = ['The calm way', 'to find your next job.'] as const;

/** The description under the title: the former v4 tagline, two lines. */
const LEAD = ['Offers from all your sources, faster applications,', 'clear tracking and interview prep.'] as const;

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
      <div className="home-actions">
        {/* Until NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL is set, it scrolls to the product card below (#download). */}
        <a href={downloadHref()} data-cta="home-download" className="home-download">
          <AppleLogo />
          Download for macOS
        </a>
      </div>
      <div id="download" className="home-card">
        {/* The live Board (drag cards, scroll the columns), swapped in right after idle; the server renders its first state. */}
        <DemoIsland demo="board" label="Applications board, try moving a card" eager>
          <AppWindow active="applications">
            <HeroBoardScreen apps={APPLICATIONS} mobileColumn="waiting" idPrefix="hero" hint={null} />
          </AppWindow>
        </DemoIsland>
      </div>
    </section>
  );
}

/** The filled Apple logo of the macOS download button (Simple Icons, CC0). */
function AppleLogo() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}
