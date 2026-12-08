import type { Metadata } from 'next';
import { changelog } from '@/site/content/changelog';
import { type Locale } from '@/site/lib/i18n';
import { buildMetadata } from '@/site/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

const TITLE = 'Releases';
const INTRO = 'What changed in Apply, newest first.';
const EMPTY = 'The first public release is on its way. Every update will be listed here.';

/** One date format across the site: "9 Oct 2026", in mono. */
const dateFmt = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return buildMetadata({ locale, path: '/releases', title: TITLE, description: INTRO });
}

/**
 * Releases (founder, 8 Dec 2026): the centred header of the other utility pages, then public releases newest first
 * from `content/changelog.ts`, or a quiet empty state while there are none.
 */
export default async function ReleasesPage({ params }: Props) {
  await params;
  return (
    <>
      <section className="px-(--gutter) pt-16 text-center sm:pt-24">
        <h1 className="font-display text-balance text-[44px] leading-[1.05] text-stone-950 sm:text-[64px]">{TITLE}</h1>
        <p className="home-lead mx-auto mt-5 max-w-xl font-mono text-pretty">{INTRO}</p>
      </section>
      <section className="mx-auto max-w-[880px] px-(--gutter) pt-14 pb-24 sm:pt-20">
        {changelog.length === 0 ? (
          <p className="mx-auto max-w-md rounded-[20px] bg-stone-900/[0.03] px-6 py-10 text-center text-[15px] leading-[1.6] text-stone-600">{EMPTY}</p>
        ) : (
          <ol>
            {changelog.map((e) => (
              <li key={e.version} className="grid gap-3 border-t border-stone-200 py-10 first:border-t-0 sm:grid-cols-[180px_1fr] sm:gap-10">
                <div className="font-mono text-[13px] text-stone-600">
                  <time dateTime={e.date}>{dateFmt(e.date)}</time>
                  <p className="mt-1 text-stone-500">{e.version}</p>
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
        )}
      </section>
    </>
  );
}
