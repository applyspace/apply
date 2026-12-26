import type { Metadata } from 'next';
import { Closing } from '@/site/components/home/Closing';
import { FeaturesPage, featuresMetadata } from '@/site/components/areas/FeaturesPage';
import { type Locale } from '@/site/lib/i18n';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return featuresMetadata(locale);
}

export default async function FeaturesRoute({ params }: Props) {
  const { locale } = await params;
  return (
    <>
      <FeaturesPage locale={locale} />
      <Closing locale={locale} />
    </>
  );
}
