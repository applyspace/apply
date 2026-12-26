import { homeClosing } from '@/site/content/home';
import { JoinAlphaButton } from '@/site/components/ui/JoinAlphaButton';
import type { Locale } from '@/site/lib/i18n';

/**
 * The last word before the footer, with the same alpha button as the hero. It brings its own
 * large top space, so it never sits tight under a FAQ or a list, whatever comes before it.
 */
export function Closing({ locale }: { locale: Locale }) {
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
        <JoinAlphaButton locale={locale} cta="closing-start" />
      </div>
    </section>
  );
}
