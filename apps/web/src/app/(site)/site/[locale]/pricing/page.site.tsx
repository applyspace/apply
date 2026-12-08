import type { Metadata } from 'next';
import { Closing } from '@/site/components/home/Closing';
import { JsonLd } from '@/site/components/seo/JsonLd';
import { BillingScope, BillingToggle } from '@/site/components/sections/BillingToggle';
import { PageHeader } from '@/site/components/sections/PageHeader';
import { SectionRenderer } from '@/site/components/sections/SectionRenderer';
import { ui } from '@/site/content/ui';
import { getFeatures, getPage, getPlans } from '@/site/lib/content';
import { type Locale } from '@/site/lib/i18n';
import { breadcrumbLd } from '@/site/lib/jsonld';
import { siteUrl } from '@/site/lib/links';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPage('pricing', locale);
  return buildMetadata({ locale, path: '/pricing', title: page.seo.title, description: page.seo.description, noindex: page.seo.noindex, ogImageUrl: page.seo.ogImageUrl });
}

export default async function PricingPage({ params }: Props) {
  const { locale } = await params;
  const [page, features, plans] = await Promise.all([getPage('pricing', locale), getFeatures(locale), getPlans(locale)]);
  const t = ui[locale];
  // The quarterly saving on the selector badge: the smallest one across the paid plans against three monthly payments,
  // rounded down, so it stays true for every plan (16% for Plus and Max today).
  const paid = plans.filter((p) => p.priceMonthly > 0);
  const saving = paid.length ? Math.min(...paid.map((p) => Math.floor((1 - p.priceQuarterly / (3 * p.priceMonthly)) * 100))) : 0;
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: t.breadcrumbHome, url: siteUrl(locale, '/') }, { name: page.heading, url: siteUrl(locale, '/pricing') }])} />
      {/* v4 (founder, 8 Dec 2026): the utility page header with the billing selector in place of a subtitle, the plans
          and the FAQ, then the same closing as every page. */}
      <BillingScope>
        <PageHeader title={page.heading}>
          <BillingToggle saving={saving} />
        </PageHeader>
        <SectionRenderer locale={locale} sections={page.sections.filter((s) => s.type !== 'cta')} features={features} plans={plans} />
      </BillingScope>
      <Closing />
    </>
  );
}
