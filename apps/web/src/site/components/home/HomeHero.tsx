import { APPLICATIONS } from '@/site/components/demos/data';
import { HeroBoardScreen } from '@/site/components/demos/HeroBoard';
import { AppWindow } from '@/site/components/demos/parts';
import { DownloadButton } from '@/site/components/ui/DownloadButton';
import { AppleLogo } from '@/site/components/ui/AppleLogo';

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
      <p className="home-lead font-mono text-balance">
        {/* Two set lines from sm on; on phones the lead wraps freely instead of breaking mid-sentence (S11). */}
        {LEAD.map((line, i) => (
          <span key={line} className="sm:block">
            {i > 0 && <span className="sm:hidden"> </span>}
            {line}
          </span>
        ))}
      </p>
      <div className="home-actions">
        {/* Until NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL is set, a click shows a "Coming soon" pill under the button. */}
        <DownloadButton cta="home-download" className="home-download">
          <AppleLogo />
          Download for macOS
        </DownloadButton>
      </div>
      <div id="download" className="home-card">
        {/* A still picture of the product (founder, 8 Dec 2026: not interactive), a true 16:9 window from sm on. */}
        <div role="img" aria-label="The Applications board in Apply, with demo applications in Waiting, Interviewing, Accepted and the Rejected bin">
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
