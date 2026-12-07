import { HugeiconsIcon } from '@hugeicons/react';
import { Tick02Icon } from '@hugeicons/core-free-icons';
import { PlanTag } from '@/site/components/ui/PlanTag';
import { buttonStyles } from '@/site/components/ui/buttonStyles';
import type { PricingPlan } from '@/site/content/types';
import { ui } from '@/site/content/ui';
import { cn } from '@/site/lib/cn';
import type { Locale } from '@/site/lib/i18n';
import { appHref } from '@/site/lib/links';

const money = (n: number) => (n === 0 ? '€0' : `€${n.toFixed(2)}`);

export function PlanCards({ locale, plans, variant }: { locale: Locale; plans: PricingPlan[]; variant: 'compact' | 'full' }) {
  const t = ui[locale];
  const cap = (n: number | null) => (n === null ? t.unlimited : String(n));
  if (variant === 'compact') return <PlanTeaser locale={locale} plans={plans} />;

  return (
    <ul className="mx-auto grid max-w-6xl list-none gap-5 px-4 sm:px-6 md:grid-cols-3">
      {plans.map((p) => (
        <li key={p.key} className={cn('flex flex-col rounded-3xl border bg-white p-7', p.key === 'plus' ? 'border-stone-300' : 'border-stone-200')}>
          <div className="flex items-center gap-2">
            <PlanTag plan={p.key} label={t.planTag[p.key]} size="md" />
          </div>
          <p className="mt-3 text-[15px] text-stone-600">{p.tagline}</p>

          {p.priceVisible && (
            <p className="font-display mt-6 text-[44px] leading-none tabular-nums">
              {money(p.priceMonthly)}
              <span className="ml-1 font-sans text-base tracking-normal text-stone-600">{t.perMonth}</span>
            </p>
          )}

          <ul className="mt-6 divide-y divide-stone-200 border-y border-stone-200 text-[15px]">
            <li className="py-2.5"><strong className="font-semibold">{cap(p.caps.applications)}</strong> {p.caps.applications === 1 ? t.application : t.applications}</li>
            {variant === 'full' && (
              <>
                <li className="py-2.5"><strong className="font-semibold">{cap(p.caps.searchProfiles)}</strong> {p.caps.searchProfiles === 1 ? t.searchProfile : t.searchProfiles}</li>
                <li className="py-2.5"><strong className="font-semibold">{cap(p.caps.interviewTemplates)}</strong> {p.caps.interviewTemplates === 1 ? t.interviewTemplate : t.interviewTemplates}</li>
              </>
            )}
          </ul>

          {variant === 'full' && (
            <div className="mt-6 flex-1">
              {p.intro && <p className="mb-3 text-[15px] text-stone-600">{p.intro}</p>}
              <ul className="space-y-2 text-[15px]">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center text-stone-950">
                      <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2} aria-hidden />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {variant === 'full' && (
            <a href={appHref('/login', `pricing-${p.key}`)} className={buttonStyles(p.key === 'free' ? 'primary' : 'secondary', 'lg', 'mt-8 w-full')}>
              {p.ctaLabel}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * Compact pricing teaser (no page uses it today): three cards in the same order on every screen (Free, Plus, Max), described in words.
 * No prices or limits here (they depend on the plan and live on /pricing). Plus carries the lilac tint; no
 * "most chosen" label (no data to back it).
 */
function PlanTeaser({ locale, plans }: { locale: Locale; plans: PricingPlan[] }) {
  const t = ui[locale];
  return (
    <ul className="mx-auto grid max-w-[1248px] list-none gap-4 px-4 sm:px-6 md:grid-cols-3">
      {plans.map((p) => (
        <li
          key={p.key}
          data-reveal
          className={cn('flex flex-col rounded-2xl border p-6 sm:p-7', p.key === 'plus' ? 'border-stone-300 bg-stone-50' : 'border-stone-200 bg-white')}
        >
          <PlanTag plan={p.key} label={t.planTag[p.key]} size="md" className="self-start" />
          <p className="mt-5 flex-1 text-pretty text-[17px] leading-[1.5] text-stone-800">{p.tagline}</p>
          <a
            href={appHref('/login', `home-plan-${p.key}`)}
            className={buttonStyles(p.key === 'free' ? 'primary' : 'secondary', 'lg', 'mt-8 w-full')}
          >
            {p.key === 'free' ? t.startPlan : t.choosePlan(p.name)}
          </a>
        </li>
      ))}
    </ul>
  );
}
