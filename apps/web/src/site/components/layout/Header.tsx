import Link from 'next/link';
import { PLUME_PATH } from '@/site/components/ui/Plume';
import { ui } from '@/site/content/ui';
import { localePath, type Locale } from '@/site/lib/i18n';

/**
 * Beta header (Dec 2026): the plume far left and nothing else. The v4 navigation (Product, Resources, Pricing, Sign in
 * and the pill) is set aside while the site is a single "Join the beta" page; git history keeps it (WEB-16).
 */
export async function Header({ locale }: { locale: Locale }) {
  const t = ui[locale];
  return (
    <header className="site-header">
      <Link href={localePath(locale, '/')} aria-label={t.homeLabel} className="site-plume">
        {/* The shared Plume is 350 x 205; this crop is stretched to the proportions of the founder's capture. */}
        <svg aria-hidden viewBox="46 104 340 200" preserveAspectRatio="none">
          <path fill="currentColor" d={PLUME_PATH} />
        </svg>
      </Link>
    </header>
  );
}
