import type { Metadata } from 'next';
import { HomeHero } from '@/site/components/home/HomeHero';
import { JsonLd } from '@/site/components/seo/JsonLd';
import { getFeatures, getPage, getPlans } from '@/site/lib/content';
import { type Locale } from '@/site/lib/i18n';
import { softwareApplicationLd } from '@/site/lib/jsonld';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPage('home', locale);
  return buildMetadata({ locale, path: '/', title: page.seo.title, description: page.seo.description, absoluteTitle: true, noindex: page.seo.noindex, ogImageUrl: page.seo.ogImageUrl });
}

/**
 * Homepage, art direction v4 (founder capture, Oct 2026): the hero and the beta sign-up, nothing else (beta scope, Dec 2026).
 * features, views, apps, closing call) are gone; SEO still comes from the `home` page document.
 */
export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const [features, plans] = await Promise.all([getFeatures(locale), getPlans(locale)]);

  return (
    <>
      <JsonLd data={softwareApplicationLd(locale, features, plans)} />
      <HomeHero locale={locale} />
    </>
  );
}
