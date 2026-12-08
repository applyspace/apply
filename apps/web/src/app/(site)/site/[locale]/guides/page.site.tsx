import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/site/components/seo/JsonLd';
import { ui } from '@/site/content/ui';
import { getPage, getResources } from '@/site/lib/content';
import { localePath, type Locale } from '@/site/lib/i18n';
import { breadcrumbLd } from '@/site/lib/jsonld';
import { siteUrl } from '@/site/lib/links';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

const TITLE = 'Guides';
const dateFmt = (iso: string, locale: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(iso));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPage('resources', locale);
  return buildMetadata({ locale, path: '/guides', title: TITLE, description: page.seo.description, noindex: page.seo.noindex, ogImageUrl: page.seo.ogImageUrl });
}

/**
 * Guides (founder, 8 Dec 2026: /guides, Resources is gone): a centred v4 header, then the articles as quiet rows, the
 * date and reading time in Geist Mono on the left, title and excerpt on the right.
 */
export default async function GuidesPage({ params }: Props) {
  const { locale } = await params;
  const [page, guides] = await Promise.all([getPage('resources', locale), getResources(locale)]);
  const t = ui[locale];
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: t.breadcrumbHome, url: siteUrl(locale, '/') }, { name: TITLE, url: siteUrl(locale, '/guides') }])} />
      <section className="px-(--gutter) pt-16 text-center sm:pt-24">
        <h1 className="font-display text-balance text-[44px] leading-[1.05] text-stone-950 sm:text-[64px]">{TITLE}</h1>
        <p className="home-lead mx-auto mt-5 max-w-xl font-mono text-pretty">{page.intro}</p>
      </section>
      <section className="mx-auto max-w-[1040px] px-(--gutter) pt-16 pb-24 sm:pt-24">
        {guides.length === 0 ? (
          <p className="text-center text-stone-600">{t.noArticles}</p>
        ) : (
          <ul className="list-none border-t border-stone-200 p-0">
            {guides.map((g) => (
              <li key={g.slug} className="border-b border-stone-200">
                <article className="group relative grid gap-3 py-10 sm:grid-cols-[200px_1fr] sm:gap-12">
                  <p className="font-mono text-xs leading-6 tracking-wide text-stone-500 uppercase">
                    <time dateTime={g.publishedAt}>{dateFmt(g.publishedAt, locale)}</time>
                    <span className="block">{t.readingTime(g.readingMinutes)}</span>
                  </p>
                  <div>
                    <p className="text-[13px] text-stone-500">{g.category}</p>
                    <h2 className="font-display mt-1 text-[26px] leading-tight text-balance text-stone-950 sm:text-[30px]">
                      <Link href={localePath(locale, `/guides/${g.slug}`)} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-stone-300 group-hover:underline-offset-4">
                        {g.title}
                      </Link>
                    </h2>
                    <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.6] text-pretty text-stone-600">{g.excerpt}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
