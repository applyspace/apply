import type { Metadata } from 'next';
import { Hero } from '@/site/components/sections/Hero';
import { changelog } from '@/site/content/changelog';
import { type Locale } from '@/site/lib/i18n';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

const TITLE = 'Releases';
const INTRO = 'What changed in Apply, newest first.';

const dateFmt = (iso: string, locale: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildMetadata({ locale, path: '/releases', title: TITLE, description: INTRO });
}

/** Releases (founder, 8 Dec 2026: /releases, was /whats-new): what shipped, newest first, from `content/changelog.ts`. */
export default async function ReleasesPage({ params }: Props) {
  const { locale } = await params;
  return (
    <>
      <Hero locale={locale} heading={TITLE} intro={INTRO} align="left" />
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-24 sm:px-6">
        <ol className="max-w-3xl">
          {changelog.map((e) => (
            <li key={e.version} className="grid gap-3 border-t border-stone-200 py-10 sm:grid-cols-[180px_1fr] sm:gap-10">
              <div>
                <time dateTime={e.date} className="text-sm text-stone-600">
                  {dateFmt(e.date, locale)}
                </time>
                <p className="mt-1 font-mono text-xs tracking-wide text-stone-500 uppercase">{e.version}</p>
              </div>
              <div>
                <h2 className="text-xl tracking-tight text-stone-950">{e.title}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-[1.6] text-stone-600 marker:text-stone-400">
                  {e.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
