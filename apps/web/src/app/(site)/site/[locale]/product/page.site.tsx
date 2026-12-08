import type { Metadata } from 'next';
import { Closing } from '@/site/components/home/Closing';
import { Integrations } from '@/site/components/home/Integrations';
import { AreaCards, ProductHero } from '@/site/components/product/ProductArea';
import { JsonLd } from '@/site/components/seo/JsonLd';
import { productOverview } from '@/site/content/product';
import { ui } from '@/site/content/ui';
import { getFeatures, getPlans } from '@/site/lib/content';
import { type Locale } from '@/site/lib/i18n';
import { breadcrumbLd, softwareApplicationLd } from '@/site/lib/jsonld';
import { siteUrl } from '@/site/lib/links';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildMetadata({ locale, path: '/product', title: 'Product', description: productOverview.lead });
}

/**
 * Product overview (founder, 8 Dec 2026): the header, the four steps of the search as cards, each leading to its own
 * page, then the integrations and the closing.
 */
export default async function ProductPage({ params }: Props) {
  const { locale } = await params;
  const [features, plans] = await Promise.all([getFeatures(locale), getPlans(locale)]);
  const t = ui[locale];
  return (
    <>
      <JsonLd data={[softwareApplicationLd(locale, features, plans), breadcrumbLd([{ name: t.breadcrumbHome, url: siteUrl(locale, '/') }, { name: 'Product', url: siteUrl(locale, '/product') }])]} />
      <ProductHero id="product-title" title={productOverview.title} lead={productOverview.lead} />
      <section aria-label="The four steps" className="px-(--gutter) pt-16 sm:pt-20">
        <div className="mx-auto max-w-page">
          <AreaCards locale={locale} />
        </div>
      </section>
      <Integrations />
      <Closing />
    </>
  );
}
