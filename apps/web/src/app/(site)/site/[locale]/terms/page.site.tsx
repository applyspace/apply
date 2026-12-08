import type { Metadata } from 'next';
import { LegalPage } from '@/site/components/legal/LegalPage';
import { terms } from '@/site/content/legal';
import { type Locale } from '@/site/lib/i18n';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildMetadata({ locale, path: terms.path, title: terms.title, description: terms.description });
}

/** Terms of use (founder, 8 Dec 2026). Copy in content/legal.ts. */
export default async function TermsPage({ params }: Props) {
  await params;
  return <LegalPage doc={terms} />;
}
