import type { Metadata } from 'next';
import { AlphaForm } from '@/site/components/alpha/AlphaForm';
import { PageHeader } from '@/site/components/sections/PageHeader';
import { ui } from '@/site/content/ui';
import { type Locale } from '@/site/lib/i18n';
import { appHref, internalHref } from '@/site/lib/links';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { title, description } = ui[locale].alpha;
  return buildMetadata({ locale, path: '/alpha', title, description });
}

/** Alpha sign-up: every "Join the alpha" button of the website leads here (startHref in lib/links.ts). */
export default async function AlphaPage({ params }: Props) {
  const { locale } = await params;
  const t = ui[locale];
  // Functions cannot cross to the client form: the sentence goes as the text before and after the address.
  const { joined, ...labels } = t.alpha;
  const [joinedBefore, joinedAfter] = joined('\n').split('\n');
  return (
    <>
      <PageHeader title={t.alpha.title} lead={t.alpha.lead} />
      <section aria-labelledby="alpha-email" className="px-(--gutter) pt-10 text-center">
        <div className="mx-auto max-w-[460px]">
          <AlphaForm labels={{ ...labels, joinedBefore, joinedAfter }} privacyHref={internalHref(locale, '/privacy')} />
          <p className="mt-8 text-sm text-stone-600">
            {t.alpha.haveAccount}{' '}
            <a href={appHref('/login', 'alpha-sign-in')} className="font-medium text-stone-950 underline underline-offset-4 hover:no-underline">
              {t.signIn}
            </a>
          </p>
        </div>
      </section>
    </>
  );
}
