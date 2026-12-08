import type { Metadata } from 'next';
import { LegalPage } from '@/site/components/legal/LegalPage';
import { privacyPolicy } from '@/site/content/legal';
import { type Locale } from '@/site/lib/i18n';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildMetadata({ locale, path: privacyPolicy.path, title: privacyPolicy.title, description: privacyPolicy.description });
}

/** Privacy policy (founder, 8 Dec 2026). Copy in content/legal.ts. */
export default async function PrivacyPage({ params }: Props) {
  await params;
  return <LegalPage doc={privacyPolicy} />;
}
