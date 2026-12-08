import { Fragment } from 'react';
import type { LegalDoc } from '@/site/content/legal';

/** `{{fact}}` in legal copy: a fact the founder still has to give, shown as a highlighted mark (see content/legal.ts). */
function Text({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\{\{[^}]+\}\})/).map((part, i) =>
        part.startsWith('{{') ? (
          <mark key={i} className="rounded-md bg-amber-100 px-1.5 py-0.5 font-mono text-[13px] text-amber-900">
            To complete: {part.slice(2, -2)}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * Privacy policy and terms (founder, 8 Dec 2026): the centred header of the other utility pages (Help center, Guides),
 * then one readable column of short sections.
 */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <section className="px-(--gutter) pt-16 text-center sm:pt-24">
        <h1 className="font-display text-balance text-[44px] leading-[1.05] text-stone-950 sm:text-[64px]">{doc.title}</h1>
        <p className="home-lead mx-auto mt-5 max-w-xl font-mono text-pretty">Last updated {doc.updated}</p>
      </section>
      <article className="mx-auto max-w-[720px] px-(--gutter) pt-14 pb-24 text-[16px] leading-[1.65] text-stone-700 sm:pt-20">
        <p className="text-[18px] leading-[1.55] text-stone-950">{doc.intro}</p>
        {doc.blocks.map((b) => (
          <section key={b.title} className="mt-12">
            <h2 className="font-display text-[26px] leading-tight text-stone-950">{b.title}</h2>
            {b.list && (
              <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 marker:text-stone-400">
                {b.list.map((item) => (
                  <li key={item}>
                    <Text text={item} />
                  </li>
                ))}
              </ul>
            )}
            {b.paragraphs?.map((p) => (
              <p key={p} className="mt-4">
                <Text text={p} />
              </p>
            ))}
            {b.cookieButton && (
              // Opened by SiteAnalyticsLoader (click delegation on [data-cookie-settings]).
              <button type="button" data-cookie-settings className="mt-5 inline-flex h-10 items-center rounded-full border-2 border-stone-200 px-4 text-sm font-medium text-stone-950 transition-colors hover:border-stone-300">
                Cookie settings
              </button>
            )}
          </section>
        ))}
      </article>
    </>
  );
}
