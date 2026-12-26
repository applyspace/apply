import Link from 'next/link';
import { ui } from '@/site/content/ui';
import type { Locale } from '@/site/lib/i18n';
import { startHref } from '@/site/lib/links';

/** The main action of the hero and the closing: opens the alpha form. Same look as the Download button (site.css). */
export function JoinAlphaButton({ locale, cta }: { locale: Locale; cta: string }) {
  return (
    <Link href={startHref(locale)} data-cta={cta} className="home-download home-join">
      {ui[locale].joinAlpha}
    </Link>
  );
}
