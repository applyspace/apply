import { SoonBadge } from './SoonBadge';
import { brandIconUrl } from '@/lib/brandfetch';
import { homeSections } from '@/site/content/home';

/**
 * Offers gathered from every job board (founder, 7 Dec 2026, from the v3 home): the boards Apply searches at once,
 * with their logos (Brandfetch, as in the app's onboarding). No JavaScript: each logo is a CSS background over the
 * board's first letter, so a logo that fails to load leaves a clean letter tile. Board search is planned (Soon).
 */
export function Boards({ soon }: { soon: string }) {
  const boards = homeSections.boards;
  return (
    <section aria-labelledby="boards-title" className="px-(--gutter) pt-(--section-lg) pb-(--section-xs)">
      <div className="mx-auto max-w-page text-center">
        <SoonBadge label={soon} />
        <h2 id="boards-title" className="font-display mx-auto mt-4 max-w-[760px] text-balance text-display-md text-stone-950">
          {boards.title}
        </h2>
        <p className="home-section-lead font-mono mx-auto mt-5 max-w-[620px] text-pretty">{boards.text}</p>
        <ul className="mx-auto mt-10 flex max-w-[1000px] flex-wrap justify-center gap-2.5 sm:gap-3">
          {boards.items.map((b) => (
            <li key={b.domain} className="flex h-14 items-center gap-3 rounded-full border border-stone-200 bg-white pr-5 pl-2.5">
              <span aria-hidden className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-stone-100 text-sm text-stone-600">
                {b.name[0]}
                <span className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${brandIconUrl(b.domain)})` }} />
              </span>
              <span className="text-body whitespace-nowrap text-stone-950">{b.name}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-stone-500">{boards.note}</p>
      </div>
    </section>
  );
}
