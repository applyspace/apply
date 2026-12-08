import { HugeiconsIcon } from '@hugeicons/react';
import { Tick02Icon } from '@hugeicons/core-free-icons';
import { FeatureName } from './FeatureLogos';
import { shownPrices } from './PlanCards';
import { RollingPrice } from './RollingPrice';
import { h2, wrapPlans } from './styles';
import { PLAN_STYLES, PlanTag } from '@/site/components/ui/PlanTag';
import { buttonStyles } from '@/site/components/ui/buttonStyles';
import type { PlanKey, PricingPlan } from '@/site/content/types';
import { ui, type CompareGroup } from '@/site/content/ui';
import { cn } from '@/site/lib/cn';
import type { Locale } from '@/site/lib/i18n';
import { appHref } from '@/site/lib/links';

/** A cell: a limit as text, true for a check, false for a pale dash. */
type Cell = string | boolean;
type Row = { label: string; feature: boolean; cells: Cell[] };
type Group = { key: CompareGroup; cap?: keyof PricingPlan['caps']; match?: RegExp };

/**
 * The groups of the table, by concept rather than by plan (founder, 8 Dec 2026), named like the home's sections. A
 * feature joins the first group whose pattern matches its name, so the CMS copy keeps working; one that matches none
 * goes to the last group, "More", shown only when it has rows. A limit opens the group it belongs to.
 */
const GROUPS: Group[] = [
  { key: 'find', cap: 'searchProfiles', match: /search|alert|compan|network|source/i },
  { key: 'apply', match: /resume|cover letter|autofill/i },
  { key: 'track', cap: 'applications', match: /track|progress/i },
  { key: 'prepare', cap: 'interviewTemplates', match: /interview/i },
  { key: 'connections', match: /connection/i },
  { key: 'more' },
];

const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * "Plans and features" (founder, 8 Dec 2026, after Notion's pricing page): the full comparison, open under the plan
 * cards of /pricing and as wide as them, its title on the left. One column per plan, headed by its tag, then its price
 * (from sm, following the billing selector) and its button (from lg); then the rows by group, a hairline under each.
 * In a group the limit comes first, then the features in the order of the plans that bring them, each included in the
 * plans after it ("Everything in Free, plus…"): a check on the plan's flat colour, or a pale dash. Built from the plan
 * data, so it always matches the cards. A real table, so screen readers read it by row and column.
 */
export function PlanComparison({ locale, plans }: { locale: Locale; plans: PricingPlan[] }) {
  const t = ui[locale];
  const capValue = (n: number | null) => (n === null ? t.unlimited : String(n));
  const capLabel = { applications: t.applications, searchProfiles: t.searchProfiles, interviewTemplates: t.interviewTemplates };
  // Every feature once, with the first plan that has it.
  const seen = new Set<string>();
  const features = plans.flatMap((p, i) => p.features.filter((f) => !seen.has(f) && seen.add(f)).map((name) => ({ name, from: i })));
  const groupOf = (name: string) => (GROUPS.find((g) => g.match?.test(name)) ?? GROUPS[GROUPS.length - 1]).key;
  const groups = GROUPS.map(({ key, cap }) => {
    const rows: Row[] = features
      .filter((f) => groupOf(f.name) === key)
      .map((f) => ({ label: f.name, feature: true, cells: plans.map((_, j) => j >= f.from) }));
    if (cap) rows.unshift({ label: upperFirst(capLabel[cap]), feature: false, cells: plans.map((p) => capValue(p.caps[cap])) });
    return { key, rows };
  }).filter((g) => g.rows.length > 0);

  return (
    <section id="plans-and-features" aria-labelledby="plans-and-features-title" className={cn(wrapPlans, 'pt-20 sm:pt-32')}>
      {/* The title sits in the table's empty first column, level with the plan tags (founder, 8 Dec 2026): its capitals
          span the tags' height (4px up). On phones, where that column is narrow, it stays above the table. */}
      <div className="relative">
        <h2 id="plans-and-features-title" className={cn(h2, 'sm:absolute sm:-top-1 sm:left-0 sm:w-[34%] sm:pr-4')}>
          {t.compareTitle}
        </h2>
        <table aria-labelledby="plans-and-features-title" className="mt-8 w-full table-fixed border-collapse text-[13px] text-stone-950 sm:mt-0 sm:text-[15px]">
          <colgroup>
            <col className="w-[35%] sm:w-[34%]" />
            {plans.map((p) => (
              <col key={p.key} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">{t.compareFeature}</span>
              </th>
              {plans.map((p) => (
                <th key={p.key} scope="col" className="pb-4 pl-2 text-left align-bottom sm:px-4 sm:pb-0">
                  <PlanTag plan={p.key} label={t.planTag[p.key]} size="sm" className="sm:px-4 sm:py-1 sm:text-lg" />
                </th>
              ))}
            </tr>
            {/* Each plan's price and button in a row of their own, so a column's header stays the plan's name. */}
            <tr>
              <td />
              {plans.map((p) => (
                <td key={p.key} className="pl-2 align-top sm:px-4 sm:pb-6">
                  {p.priceVisible && (
                    <p className="font-display mt-5 hidden text-[30px] leading-none tabular-nums sm:block">
                      <RollingPrice {...shownPrices(p, t.perMonth)} />
                    </p>
                  )}
                  {/* "Start with <plan>", as on the cards (founder, 8 Dec 2026). */}
                  <a
                    href={appHref('/login', `pricing-table-${p.key}`)}
                    className={buttonStyles(p.key === 'free' ? 'primary' : 'secondary', 'md', 'mt-6 hidden w-full lg:inline-flex')}
                  >
                    {`Start with ${p.name}`}
                  </a>
                </td>
              ))}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.key}>
              <tr className="border-b border-stone-200">
                {/* The group's name in mono capitals, like the eyebrows of the home's sections. */}
                <th
                  scope="rowgroup"
                  colSpan={plans.length + 1}
                  className="pt-10 pb-3 text-left font-mono text-xs font-medium tracking-[0.12em] text-stone-600 uppercase sm:pt-12"
                >
                  {t.compareGroups[g.key]}
                </th>
              </tr>
              {g.rows.map((row) => (
                <tr key={row.label} className="border-b border-stone-200">
                  <th scope="row" className="py-3.5 pr-3 text-left align-middle font-normal sm:py-4">
                    {row.feature ? <FeatureName feature={row.label} /> : row.label}
                  </th>
                  {row.cells.map((c, i) => (
                    <td key={plans[i].key} className="py-3.5 pl-2 align-middle sm:px-4 sm:py-4">
                      <Mark cell={c} plan={plans[i].key} included={t.included} missing={t.notIncluded} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}

function Mark({ cell, plan, included, missing }: { cell: Cell; plan: PlanKey; included: string; missing: string }) {
  if (typeof cell === 'string') return <span className="text-[12px] font-semibold tabular-nums sm:text-[15px]">{cell}</span>;
  if (cell)
    return (
      <>
        <span aria-hidden className={cn('inline-flex size-6 items-center justify-center rounded-full align-middle', PLAN_STYLES[plan].check)}>
          <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.5} />
        </span>
        <span className="sr-only">{included}</span>
      </>
    );
  return (
    <>
      <span aria-hidden className="inline-block h-[1.5px] w-3.5 rounded-full bg-stone-300 align-middle" />
      <span className="sr-only">{missing}</span>
    </>
  );
}
