import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductAreaPage } from '@/site/components/product/ProductArea';
import { JsonLd } from '@/site/components/seo/JsonLd';
import { productAreas } from '@/site/content/product';
import { ui } from '@/site/content/ui';
import { type Locale } from '@/site/lib/i18n';
import { breadcrumbLd } from '@/site/lib/jsonld';
import { siteUrl } from '@/site/lib/links';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale; area: string }> };

export function generateStaticParams() {
  return productAreas.map((a) => ({ area: a.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, area } = await params;
  const a = productAreas.find((x) => x.slug === area);
  if (!a) return {};
  return buildMetadata({ locale, path: `/product/${a.slug}`, title: `${a.name}: ${a.title.replace(/\.$/, '')}`, description: a.lead });
}

/** /product/find, /product/apply, /product/track, /product/prepare (founder, 8 Dec 2026). */
export default async function ProductAreaRoute({ params }: Props) {
  const { locale, area } = await params;
  const a = productAreas.find((x) => x.slug === area);
  if (!a) notFound();
  const t = ui[locale];
  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: t.breadcrumbHome, url: siteUrl(locale, '/') },
          { name: 'Product', url: siteUrl(locale, '/product') },
          { name: a.name, url: siteUrl(locale, `/product/${a.slug}`) },
        ])}
      />
      <ProductAreaPage locale={locale} area={a} />
    </>
  );
}
