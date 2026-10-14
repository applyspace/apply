import type { Metadata } from 'next';
import { AreaPage, areaMetadata } from '@/site/components/areas/AreaPage';
import { type Locale } from '@/site/lib/i18n';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return areaMetadata(locale, 'search');
}

export default async function SearchPage({ params }: Props) {
  const { locale } = await params;
  return <AreaPage locale={locale} slug="search" />;
}
