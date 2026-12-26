import type { Metadata } from 'next';
import { Apps } from '@/site/components/home/Apps';
import { ApplyStory } from '@/site/components/home/ApplyStory';
import { Closing } from '@/site/components/home/Closing';
import { Connect } from '@/site/components/home/Connect';
import { HomeHero } from '@/site/components/home/HomeHero';
import { Integrations } from '@/site/components/home/Integrations';
import { Prepare } from '@/site/components/home/Prepare';
import { Track } from '@/site/components/home/Track';
import { JsonLd } from '@/site/components/seo/JsonLd';
import { ui } from '@/site/content/ui';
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
 * Homepage, art direction v4: the hero, then one idea per section: connect your job boards,
 * apply, track, prepare, integrations, your devices, and a closing word. SEO still comes from the `home` page document.
 */
export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const [features, plans] = await Promise.all([getFeatures(locale), getPlans(locale)]);

  return (
    <>
      <JsonLd data={softwareApplicationLd(locale, features, plans)} />
      <HomeHero locale={locale} />
      <Connect />
      <ApplyStory />
      <Track figureLabel={ui[locale].figure} />
      <Prepare />
      <Integrations />
      <Apps locale={locale} soon={ui[locale].soon} />
      <Closing locale={locale} />
    </>
  );
}
