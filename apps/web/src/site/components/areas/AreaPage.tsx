import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FeatureTiles } from './FeatureTiles';
import { frame, h1, inner } from './styles';
import { JsonLd } from '@/site/components/seo/JsonLd';
import type { AreaSlug } from '@/site/content/types';
import { ui } from '@/site/content/ui';
import { cn } from '@/site/lib/cn';
import { getAreas, getSiteSettings } from '@/site/lib/content';
import type { Locale } from '@/site/lib/i18n';
import { breadcrumbLd } from '@/site/lib/jsonld';
import { internalHref, siteUrl } from '@/site/lib/links';
import { buildMetadata } from '@/site/lib/seo';

async function loadArea(locale: Locale, slug: AreaSlug) {
  const area = (await getAreas(locale)).find((a) => a.slug === slug);
  if (!area) notFound();
  return area;
}

/** Title is the area's name; the description is the site's default one until the founder writes page texts. */
export async function areaMetadata(locale: Locale, slug: AreaSlug): Promise<Metadata> {
  const [area, settings] = await Promise.all([loadArea(locale, slug), getSiteSettings(locale)]);
  return buildMetadata({ locale, path: `/${slug}`, title: area.title, description: settings.description });
}

/** /search, /apply and /process: the area's name, then its features. */
export async function AreaPage({ locale, slug }: { locale: Locale; slug: AreaSlug }) {
  const area = await loadArea(locale, slug);
  const t = ui[locale];
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: t.breadcrumbHome, url: siteUrl(locale, '/') },
          { name: t.featuresHeading, url: siteUrl(locale, '/features') },
          { name: area.title, url: siteUrl(locale, `/${slug}`) },
        ])}
      />
      <div className={frame}>
        <div className={inner}>
          <Link href={internalHref(locale, '/features')} className="site-areas-label">
            {t.featuresHeading}
          </Link>
          <h1 className={cn(h1, 'mt-3')}>{area.title}</h1>
          <FeatureTiles features={area.features} className="mt-10 sm:mt-14" />
        </div>
      </div>
    </>
  );
}
