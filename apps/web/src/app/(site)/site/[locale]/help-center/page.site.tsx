import type { Metadata } from 'next';
import { Closing } from '@/site/components/home/Closing';
import { FaqList } from '@/site/components/sections/FaqList';
import { helpContact, helpIntro, helpTopics } from '@/site/content/help';
import { type Locale } from '@/site/lib/i18n';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildMetadata({ locale, path: '/help-center', title: helpIntro.title, description: helpIntro.lead });
}

/**
 * Help center (founder, 8 Dec 2026, in place of /resources): a centred v4 header, then one block per topic, the topic
 * on the left (sticky on wide screens) and its questions on the right, in the same animated accordion as the FAQ.
 */
export default async function HelpCenterPage({ params }: Props) {
  await params;
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: helpTopics.flatMap((t) => t.items.map((i) => ({ '@type': 'Question', name: i.question, acceptedAnswer: { '@type': 'Answer', text: i.answer } }))),
  };
  return (
    <>
      <section className="px-(--gutter) pt-16 text-center sm:pt-24">
        <h1 className="font-display text-balance text-[44px] leading-[1.05] text-stone-950 sm:text-[64px]">{helpIntro.title}</h1>
        <p className="home-lead mx-auto mt-5 max-w-xl font-mono text-pretty">{helpIntro.lead}</p>
        <nav aria-label="Topics" className="mt-10 flex flex-wrap justify-center gap-2">
          {helpTopics.map((t) => (
            <a key={t.id} href={`#${t.id}`} className="inline-flex h-9 items-center rounded-full bg-stone-900/[0.04] px-4 text-sm text-stone-700 transition-colors hover:bg-stone-900/[0.08] hover:text-stone-950">
              {t.title}
            </a>
          ))}
        </nav>
      </section>
      <div className="mx-auto max-w-[1040px] px-(--gutter) pt-16 pb-24 sm:pt-24">
        {helpTopics.map((t) => (
          <section key={t.id} id={t.id} aria-labelledby={`${t.id}-title`} className="grid scroll-mt-28 gap-6 border-t border-stone-200 py-12 first:border-t-0 lg:grid-cols-[280px_1fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 id={`${t.id}-title`} className="font-display text-[28px] leading-tight text-stone-950">
                {t.title}
              </h2>
              <p className="mt-2 text-[15px] text-stone-600">{t.text}</p>
            </div>
            <FaqList items={t.items} />
          </section>
        ))}
        <section aria-labelledby="help-contact-title" className="grid gap-6 border-t border-stone-200 py-12 lg:grid-cols-[280px_1fr] lg:gap-16">
          <h2 id="help-contact-title" className="font-display text-[28px] leading-tight text-stone-950">
            {helpContact.title}
          </h2>
          <p className="text-[15px] text-stone-600">
            {helpContact.text}{' '}
            <a href={`mailto:${helpContact.email}`} className="font-medium text-stone-950 underline decoration-stone-300 underline-offset-4 hover:decoration-stone-950">
              {helpContact.email}
            </a>
          </p>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
      <Closing />
    </>
  );
}
