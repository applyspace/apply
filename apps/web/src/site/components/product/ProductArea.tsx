import Link from 'next/link';
import { MenuArt } from '@/site/components/layout/MenuArt';
import { ApplyStory } from '@/site/components/home/ApplyStory';
import { Closing } from '@/site/components/home/Closing';
import { Connect } from '@/site/components/home/Connect';
import { Prepare } from '@/site/components/home/Prepare';
import { Track } from '@/site/components/home/Track';
import { AppleLogo } from '@/site/components/ui/AppleLogo';
import { type ProductArea, type ProductAreaSlug, productAreas } from '@/site/content/product';
import { ui } from '@/site/content/ui';
import type { Locale } from '@/site/lib/i18n';
import { internalHref } from '@/site/lib/links';
import { AREA_WASH } from '@/site/lib/wash';
import { DownloadButton } from '@/site/components/ui/DownloadButton';

/** The home visual of each step, reused as the page's main picture (still, like on the home). */
function Visual({ slug, locale }: { slug: ProductAreaSlug; locale: Locale }) {
  if (slug === 'find') return <Connect bare />;
  if (slug === 'apply') return <ApplyStory bare />;
  if (slug === 'track') return <Track bare figureLabel={ui[locale].figure} />;
  return <Prepare bare />;
}

const Arrow = () => (
  <svg aria-hidden width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** The four steps as illustrated cards (the Product menu's cards, bigger). `except` leaves the current one out. */
export function AreaCards({ locale, except, className }: { locale: Locale; except?: ProductAreaSlug; className?: string }) {
  const list = productAreas.filter((a) => a.slug !== except);
  return (
    <ul className={`grid list-none gap-3 p-0 [&>li]:flex ${list.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'} ${className ?? ''}`}>
      {list.map((a) => (
        <li key={a.slug}>
          <Link href={internalHref(locale, `/product/${a.slug}`)} className="site-menu-card product-area-card">
            <span className={`site-menu-art ${AREA_WASH[a.slug]}`}>
              <MenuArt name={a.slug} />
            </span>
            <span className="site-menu-title">
              {a.name}
              <Arrow />
            </span>
            <span className="site-menu-text">{a.summary}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The page header shared by /product and the four step pages: small mono label, serif title, mono lead, download. */
export function ProductHero({ eyebrow, title, lead, id }: { eyebrow?: string; title: string; lead: string; id: string }) {
  return (
    <section aria-labelledby={id} className="home-hero px-(--gutter)" style={{ paddingBottom: 0 }}>
      {eyebrow && <p className="mb-5 font-mono text-xs font-medium tracking-[0.12em] text-stone-950/70 uppercase">{eyebrow}</p>}
      <h1 id={id} className="home-title font-wordmark max-w-[960px]">
        {title}
      </h1>
      <p className="home-lead font-mono">{lead}</p>
      <div className="home-actions">
        <DownloadButton cta="product-download" className="home-download">
          <AppleLogo />
          Download for macOS
        </DownloadButton>
      </div>
    </section>
  );
}

/**
 * One step of the search (founder, 8 Dec 2026: a page per part of the product, /product/<area>): the header, the
 * same still visual as on the home, the features in short columns, the other three steps, then the closing.
 */
export function ProductAreaPage({ locale, area }: { locale: Locale; area: ProductArea }) {
  return (
    <>
      <ProductHero id="product-area-title" eyebrow={area.name} title={area.title} lead={area.lead} />
      <div className="pt-16 sm:pt-20">
        <Visual slug={area.slug} locale={locale} />
      </div>
      {/* Apply's visual already carries its three captioned scenes, like on the home: no second list (founder, 8 Dec 2026). */}
      {area.slug !== 'apply' && (
      <section aria-labelledby="product-area-features" className="px-(--gutter) pt-(--section-home)">
        <div className="mx-auto max-w-[1120px]">
          <h2 id="product-area-features" className="sr-only">
            {area.name} features
          </h2>
          <ul className={`grid list-none gap-x-10 gap-y-10 p-0 sm:grid-cols-2 ${area.features.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {area.features.map((f) => (
              <li key={f.title} className="border-t border-stone-200 pt-5">
                <p className="text-[15px] font-medium tracking-tight text-stone-950">{f.title}</p>
                <p className="mt-1.5 text-sm leading-[1.55] text-pretty text-stone-600">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      )}
      <section aria-labelledby="product-area-more" className="px-(--gutter) pt-(--section-home)">
        <div className="mx-auto max-w-[1120px]">
          <h2 id="product-area-more" className="font-display text-center text-[28px] leading-tight text-stone-950 sm:text-[34px]">
            The rest of your search.
          </h2>
          <AreaCards locale={locale} except={area.slug} className="mt-10" />
        </div>
      </section>
      <Closing />
    </>
  );
}
