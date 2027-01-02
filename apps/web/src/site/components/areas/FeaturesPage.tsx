import { KeepPortfolio } from '@/site/components/ui/KeepPortfolio';
import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/site/components/seo/JsonLd';
import { productAreas } from '@/site/content/product';
import { ui } from '@/site/content/ui';
import { getSiteSettings } from '@/site/lib/content';
import type { Locale } from '@/site/lib/i18n';
import { breadcrumbLd } from '@/site/lib/jsonld';
import { internalHref, siteUrl } from '@/site/lib/links';
import { buildMetadata } from '@/site/lib/seo';

const LEAD = 'Every feature of Apply, step by step.';

export async function featuresMetadata(locale: Locale): Promise<Metadata> {
  const settings = await getSiteSettings(locale);
  return buildMetadata({ locale, path: '/features', title: ui[locale].featuresHeading, description: settings.description });
}

/**
 * /features: a centred header, then the four steps of the search, each name leading to its
 * page (/product/<area>) and its features in short columns, the same as on that page.
 */
export async function FeaturesPage({ locale }: { locale: Locale }) {
  const t = ui[locale];
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: t.breadcrumbHome, url: siteUrl(locale, '/') },
          { name: t.featuresHeading, url: siteUrl(locale, '/features') },
        ])}
      />
      <section className="px-(--gutter) pt-16 text-center sm:pt-24">
        <h1 className="font-display text-balance text-[44px] leading-[1.05] text-stone-950 sm:text-[64px]">{t.featuresHeading}</h1>
        <p className="home-lead mx-auto mt-5 max-w-xl font-mono text-pretty">{LEAD}</p>
      </section>
      <div className="mx-auto max-w-[1120px] px-(--gutter) pt-16 pb-24 sm:pt-24">
        {productAreas.map((area) => (
          <section key={area.slug} aria-labelledby={`h-${area.slug}`} className="border-t border-stone-200 py-12 first:border-t-0 first:pt-0">
            <h2 id={`h-${area.slug}`} className="font-display text-[30px] leading-tight text-stone-950 sm:text-[36px]">
              <Link href={internalHref(locale, `/product/${area.slug}`)} className="group inline-flex items-center gap-3">
                {area.name}
                <svg aria-hidden width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </h2>
            <p className="mt-2 text-[15px] text-stone-950/70">{area.summary}</p>
            <ul className="mt-8 grid list-none gap-x-10 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {area.features.map((f) => (
                <li key={f.title} className="border-t border-stone-200 pt-5">
                  <p className="text-[15px] font-medium tracking-tight text-stone-950">{f.title}</p>
                  <p className="mt-1.5 text-sm leading-[1.55] text-pretty text-stone-600"><KeepPortfolio text={f.text} /></p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
