import { AppleLogo } from '@/site/components/ui/AppleLogo';
import { homeClosing } from '@/site/content/home';
import { DownloadButton } from '@/site/components/ui/DownloadButton';

/**
 * The last word before the footer (founder, 7 Dec 2026), with the same Download button as the hero. It brings its own
 * large top space (founder, 8 Dec 2026), so it never sits tight under a FAQ or a list, whatever comes before it.
 */
export function Closing() {
  return (
    <section aria-labelledby="closing-title" className="px-(--gutter) pt-(--section-home) pb-(--section-xl) text-center">
      <h2 id="closing-title" className="home-title font-wordmark">
        {homeClosing.title.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h2>
      <p className="home-lead font-mono">{homeClosing.lead}</p>
      <div className="home-actions">
        <DownloadButton cta="home-closing-download" className="home-download">
          <AppleLogo />
          Download for macOS
        </DownloadButton>
      </div>
    </section>
  );
}
