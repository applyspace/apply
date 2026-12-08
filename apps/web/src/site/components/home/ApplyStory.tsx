import { Point, Story } from './Story';
import { AutofillArt, LetterArt, OfferArt } from './ApplyArt';
import { homeStories } from '@/site/content/home';
import { AREA_WASH } from '@/site/lib/wash';

const [insights, letter, send] = homeStories.apply.points;

const BLOCKS = [
  { point: insights, art: <OfferArt /> },
  { point: letter, art: <LetterArt /> },
  { point: send, art: <AutofillArt /> },
];

/**
 * Apply (founder, 7 Dec 2026): three blocks, the job post with its insights, the cover letter being written, and the
 * application filled in with the documents attached. Each block is a shadcn/ui card on Apply's pale wash, with its
 * point written underneath. Each card plays a short scene on loop (ApplyArt.tsx, founder 8 Dec 2026).
 */
export function ApplyStory({ bare = false }: { bare?: boolean }) {
  return (
    <Story id="apply" story={homeStories.apply} bare={bare} eyebrow="Apply">
      <ul className="mx-auto grid max-w-[1120px] gap-6 lg:grid-cols-3 lg:gap-5">
        {BLOCKS.map((b) => (
          <li key={b.point.title}>
            <div aria-hidden inert className={`home-apply-panel ${AREA_WASH.apply}`}>
              {b.art}
            </div>
            <Point point={b.point} className="mt-4 px-1" />
          </li>
        ))}
      </ul>
    </Story>
  );
}
