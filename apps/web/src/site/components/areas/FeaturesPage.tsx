import type { Metadata } from 'next';
import Link from 'next/link';
import { FeatureTiles } from './FeatureTiles';
import { frame, h1, inner } from './styles';
import { JsonLd } from '@/site/components/seo/JsonLd';
import { ui } from '@/site/content/ui';
import { getAreas, getSiteSettings } from '@/site/lib/content';
import type { Locale } from '@/site/lib/i18n';
import { breadcrumbLd } from '@/site/lib/jsonld';
import { internalHref, siteUrl } from '@/site/lib/links';
import { buildMetadata } from '@/site/lib/seo';

/** Title is "Features"; the description is the site's default one until the founder writes page texts. */
export async function featuresMetadata(locale: Locale): Promise<Metadata> {
  const settings = await getSiteSettings(locale);
  return buildMetadata({ locale, path: '/features', title: ui[locale].featuresHeading, description: settings.description });
}

/** /features: every feature, grouped by area. Each area's name links to its own page. */
export async function FeaturesPage({ locale }: { locale: Locale }) {
  const areas = await getAreas(locale);
  const t = ui[locale];
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: t.breadcrumbHome, url: siteUrl(locale, '/') },
          { name: t.featuresHeading, url: siteUrl(locale, '/features') },
        ])}
      />
      <div className={frame}>
        <div className={inner}>
          <h1 className={h1}>{t.featuresHeading}</h1>
          <div className="mt-10 flex flex-col gap-(--section-md) sm:mt-14">
            {areas.map((area) => (
              <section key={area.slug} aria-labelledby={`h-${area.slug}`}>
                <h2 id={`h-${area.slug}`} className="site-areas-heading">
                  <Link href={internalHref(locale, `/${area.slug}`)}>
                    {area.title}
                    <svg aria-hidden width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </h2>
                <FeatureTiles features={area.features} className="mt-5" />
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
