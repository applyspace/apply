import { HugeiconsIcon } from '@hugeicons/react';
import { Tick02Icon } from '@hugeicons/core-free-icons';
import { ComparisonToggle } from './ComparisonToggle';
import { FeatureName } from './FeatureLogos';
import { PLAN_STYLES, PlanTag } from '@/site/components/ui/PlanTag';
import type { PlanKey, PricingPlan } from '@/site/content/types';
import { ui } from '@/site/content/ui';
import { cn } from '@/site/lib/cn';
import type { Locale } from '@/site/lib/i18n';

/** A cell: a limit as text, true for a check, false for a pale dash. */
type Cell = string | boolean;

const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The full plan comparison under the plan cards of /pricing (founder, 8 Dec 2026, brought over from the app's
 * onboarding plan step), behind the "See full plan comparison" button. The three limits with their values come first,
 * then every feature, listed in the plan that brings it and included in the plans after it ("Everything in Free,
 * plus…"). Each plan is one continuous light tint from its tag down to the last row, rounded only on the outer corners
 * of the block; an included feature shows a check on the plan's colour, a missing one a pale dash. Built from the plan
 * data, so it always matches the cards. A real table, so screen readers read it by row and column.
 */
export function PlanComparison({ locale, plans }: { locale: Locale; plans: PricingPlan[] }) {
  const t = ui[locale];
  const cap = (n: number | null) => (n === null ? t.unlimited : String(n));
  const seen = new Set<string>();
  const rows: { label: string; feature: boolean; cells: Cell[] }[] = [
    { label: upperFirst(t.applications), feature: false, cells: plans.map((p) => cap(p.caps.applications)) },
    { label: upperFirst(t.searchProfiles), feature: false, cells: plans.map((p) => cap(p.caps.searchProfiles)) },
    { label: upperFirst(t.interviewTemplates), feature: false, cells: plans.map((p) => cap(p.caps.interviewTemplates)) },
    ...plans.flatMap((p, i) =>
      p.features.filter((f) => !seen.has(f) && seen.add(f)).map((f) => ({ label: f, feature: true, cells: plans.map((_, j) => j >= i) })),
    ),
  ];
  const lastRow = rows.length - 1;
  const lastCol = plans.length - 1;
  // The outer corners of the tinted block: the first and last plan columns, on the first and last rows.
  const corner = (r: number, i: number) =>
    cn(r === -1 && i === 0 && 'rounded-tl-3xl', r === -1 && i === lastCol && 'rounded-tr-3xl', r === lastRow && i === 0 && 'rounded-bl-3xl', r === lastRow && i === lastCol && 'rounded-br-3xl');

  return (
    <ComparisonToggle show={t.compareShow} hide={t.compareHide}>
      <div className="mx-auto max-w-4xl px-4 pt-8 pb-2 sm:px-6">
        <table className="w-full table-fixed border-separate border-spacing-0 text-[13px] text-stone-950 sm:text-[15px]">
          <caption className="sr-only">{t.compareCaption}</caption>
          <colgroup>
            <col className="w-[37%] sm:w-[44%]" />
            {plans.map((p) => (
              <col key={p.key} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">{t.compareFeature}</span>
              </th>
              {plans.map((p, i) => (
                <th key={p.key} scope="col" className={cn(PLAN_STYLES[p.key].tint, corner(-1, i), 'px-1 pt-5 pb-4 text-center')}>
                  <PlanTag plan={p.key} label={t.planTag[p.key]} size="sm" className="sm:px-4 sm:py-1 sm:text-lg" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row.label}>
                <th scope="row" className="py-2.5 pr-3 text-left align-middle [font-weight:inherit]">
                  {row.feature ? <FeatureName feature={row.label} /> : row.label}
                </th>
                {row.cells.map((c, i) => (
                  <td key={plans[i].key} className={cn(PLAN_STYLES[plans[i].key].tint, corner(r, i), 'px-1 py-2.5 text-center align-middle', r === lastRow && 'pb-5')}>
                    <Mark cell={c} plan={plans[i].key} included={t.included} missing={t.notIncluded} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ComparisonToggle>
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
