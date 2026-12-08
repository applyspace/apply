import Link from 'next/link';
import { buttonStyles } from '@/site/components/ui/buttonStyles';
import { ui } from '@/site/content/ui';

export const metadata = { title: 'Page not found', robots: { index: false, follow: false } };

/**
 * The website's 404 (founder, 8 Dec 2026): the hero's type and lead, a light joke on the job search, and two ways
 * back. Signed-out visitors reach it on any unknown path (lib/site-routing.ts and the catch-all route next to it).
 */
export default function NotFound() {
  const t = ui.en;
  return (
    <section className="home-hero px-(--gutter) pb-(--section-lg)">
      <p className="mb-5 font-mono text-xs font-medium tracking-[0.12em] text-stone-950/70 uppercase">404</p>
      <h1 className="home-title font-wordmark max-w-[860px]">{t.notFoundTitle}</h1>
      <p className="home-lead mx-auto max-w-xl font-mono text-pretty">{t.notFoundText}</p>
      <div className="home-actions flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonStyles('primary', 'lg')}>
          {t.backHome}
        </Link>
        <Link href="/product" className={buttonStyles('secondary', 'lg')}>
          {t.notFoundProduct}
        </Link>
      </div>
    </section>
  );
}
