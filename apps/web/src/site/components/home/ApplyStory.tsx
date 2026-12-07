import { Story } from './Story';
import { COMPANIES } from '@/site/components/demos/data';
import { CompanyMark } from '@/site/components/demos/parts';
import { homeStories } from '@/site/content/home';

const company = COMPANIES.ferma;

/** Highlighted phrases of the sample job post, each tagged with what the insight reads in it. */
const POST: { text: string; mark?: 'must' | 'nice' | 'signal' }[] = [
  { text: 'You’ll own the design of our ordering app, ' },
  { text: 'from research to shipped screens', mark: 'signal' },
  { text: '. We’re looking for ' },
  { text: '5+ years in product design', mark: 'must' },
  { text: ' and ' },
  { text: 'a strong portfolio of mobile work', mark: 'must' },
  { text: '. ' },
  { text: 'Experience with design systems', mark: 'nice' },
  { text: ' is a plus. You’ll work with ' },
  { text: 'a small team that moves fast', mark: 'signal' },
  { text: '.' },
];

const MARK = {
  must: 'bg-[#f6d6c4] text-stone-950',
  nice: 'bg-[#dcefd9] text-stone-950',
  signal: 'bg-[#e6dafa] text-stone-950',
} as const;

const INSIGHTS = [
  { mark: 'must' as const, label: 'Must-have', items: ['5+ years in product design', 'Mobile portfolio'] },
  { mark: 'nice' as const, label: 'Nice to have', items: ['Design systems'] },
  { mark: 'signal' as const, label: 'Signals', items: ['End-to-end ownership', 'Small, fast team'] },
];

/**
 * Apply (founder, 7 Dec 2026): what an offer really asks for. A sample job post with its key phrases highlighted,
 * the insights read from it, and the start of a cover letter drafted from them. Static, decorative HTML.
 */
export function ApplyStory() {
  return (
    <Story id="apply" story={homeStories.apply} tone="apply">
      <div aria-hidden className="grid gap-4 p-5 text-left sm:p-8 md:grid-cols-[1.15fr_1fr] md:gap-5 md:p-10">
        <div className="rounded-2xl bg-white p-5 shadow-[inset_0_0_0_1px_rgb(44_13_41/0.06)] sm:p-7">
          <div className="flex items-center gap-3">
            <CompanyMark company={company} />
            <div>
              <p className="text-[15px] font-semibold tracking-tight text-stone-950">Senior Product Designer</p>
              <p className="text-sm text-stone-500">{company.name} · Paris · Hybrid</p>
            </div>
          </div>
          <p className="mt-5 text-[15px] leading-[1.75] text-stone-600">
            {POST.map((p, i) =>
              p.mark ? (
                <mark key={i} className={`rounded-[4px] px-1 py-0.5 ${MARK[p.mark]}`}>
                  {p.text}
                </mark>
              ) : (
                <span key={i}>{p.text}</span>
              ),
            )}
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-white p-5 shadow-[inset_0_0_0_1px_rgb(44_13_41/0.06)] sm:p-6">
            <p className="font-mono text-xs tracking-wide text-stone-500 uppercase">Insights</p>
            <ul className="mt-3 space-y-3">
              {INSIGHTS.map((g) => (
                <li key={g.label}>
                  <p className="text-sm text-stone-500">{g.label}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {g.items.map((it) => (
                      <span key={it} className={`rounded-full px-2.5 py-1 text-[13px] ${MARK[g.mark]}`}>
                        {it}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-1 rounded-2xl bg-white p-5 shadow-[inset_0_0_0_1px_rgb(44_13_41/0.06)] sm:p-6">
            <p className="font-mono text-xs tracking-wide text-stone-500 uppercase">Cover letter, draft</p>
            <p className="mt-3 text-[15px] leading-[1.65] text-stone-700">
              Hello {company.name} team, I’ve spent the last six years designing mobile products end to end, most recently a
              <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-pulse bg-stone-900" />
            </p>
          </div>
        </div>
      </div>
    </Story>
  );
}
