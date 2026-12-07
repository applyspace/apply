import { BrandMark, Point, Story } from './Story';
import { brandIconUrl } from '@/lib/brandfetch';
import { COMPANIES } from '@/site/components/demos/data';
import { CompanyMark } from '@/site/components/demos/parts';
import { homeSections, homeStories } from '@/site/content/home';

const boards = homeSections.boards.items;
const [accounts, search, criteria] = homeStories.connect.points;

/** Rows of the board list: 48px high, 12px apart. The funnel's lines start at the middle of each row. */
const ROW = 48;
const GAP = 12;
const HEIGHT = boards.length * ROW + (boards.length - 1) * GAP;
const MID = HEIGHT / 2;

const domain = (name: string) => boards.find((b) => b.name === name)?.domain ?? '';

/** Sample results: the same offer found on two boards shows up once, with both sources. */
const RESULTS = [
  { company: COMPANIES.ferma, title: 'Senior Product Designer', meta: 'Paris · Hybrid · €58-66k', sources: ['Welcome to the Jungle', 'LinkedIn'] },
  { company: COMPANIES.cobaltine, title: 'Product Designer, Design System', meta: 'Paris · Remote · €55-62k', sources: ['HelloWork'] },
  { company: COMPANIES.nimbalo, title: 'Lead Product Designer', meta: 'Paris · On-site · €68-78k', sources: ['Indeed', 'Glassdoor'] },
  { company: COMPANIES.kiwimo, title: 'Product Designer, Mobility', meta: 'Paris · Hybrid · €50-56k', sources: ['Jobs That Make Sense'] },
];

const CRITERIA = ['Product Designer', 'Paris', 'Permanent', '€50k+'];

/**
 * Connect your job boards (founder, 7 Dec 2026): a funnel. The job boards one under the other on the left, lines
 * that run from each of them into a single list of results on the right, and each point written next to its part.
 * The boards' names and logos appear only here. Decorative: the points carry the meaning.
 */
export function Connect() {
  return (
    <Story id="connect" story={homeStories.connect}>
      <div className="mx-auto grid max-w-[1120px] items-end gap-10 lg:grid-cols-[250px_minmax(80px,1fr)_460px] lg:gap-0">
        <div>
          <Point point={accounts} className="mb-6 max-w-[250px]" />
          <ul aria-label="Job boards" className="flex flex-wrap gap-2 lg:flex-col lg:gap-3">
            {boards.map((b) => (
              <li key={b.domain} className="flex h-12 items-center gap-3 rounded-full bg-white pr-5 pl-1.5 shadow-[0_0_0_1px_rgb(44_13_41/0.07),0_2px_8px_rgb(44_13_41/0.04)] lg:w-full">
                <BrandMark src={brandIconUrl(b.domain)} className="size-9 rounded-full object-cover ring-1 ring-stone-200" />
                <span className="text-[15px] whitespace-nowrap text-stone-950">{b.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <svg aria-hidden className="home-funnel hidden w-full lg:block" viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" style={{ height: HEIGHT }}>
          {boards.map((b, i) => {
            const y = i * (ROW + GAP) + ROW / 2;
            return <path key={b.domain} d={`M0 ${y} C 55 ${y}, 45 ${MID}, 100 ${MID}`} />;
          })}
        </svg>

        <div>
          <div className="lg:flex lg:h-(--h) lg:flex-col lg:justify-center" style={{ ['--h' as string]: `${HEIGHT}px` }}>
            <Point point={search} className="mb-4 max-w-[360px]" />
            <div aria-hidden className="overflow-hidden rounded-2xl bg-white text-left shadow-[0_0_0_1px_rgb(44_13_41/0.07),0_12px_32px_rgb(44_13_41/0.06)]">
              <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
                <p className="text-[15px] font-semibold tracking-tight text-stone-950">
                  Job offers <span className="ml-1 text-sm font-normal text-stone-500">4 new</span>
                </p>
                <span className="text-xs text-stone-500">From 8 boards</span>
              </div>
              <div className="flex flex-wrap gap-1.5 border-b border-stone-200 px-4 py-3">
                {CRITERIA.map((c) => (
                  <span key={c} className="rounded-full bg-stone-100 px-2.5 py-1 text-[12.5px] text-stone-800">
                    {c}
                  </span>
                ))}
                <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[12.5px] text-stone-500 line-through">Agencies</span>
              </div>
              <ul>
                {RESULTS.map((r) => (
                  <li key={r.title} className="flex items-center gap-3 border-b border-stone-200 px-4 py-3 last:border-b-0">
                    <CompanyMark company={r.company} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-stone-950">{r.title}</p>
                      <p className="truncate text-xs text-stone-500">
                        {r.company.name} · {r.meta}
                      </p>
                    </div>
                    <span className="flex shrink-0 -space-x-1.5">
                      {r.sources.map((s) => (
                        <BrandMark key={s} src={brandIconUrl(domain(s))} className="size-6 rounded-full object-cover ring-2 ring-white" />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <Point point={criteria} className="mt-4 max-w-[360px]" />
          </div>
        </div>
      </div>
    </Story>
  );
}
