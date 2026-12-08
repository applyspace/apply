'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RollingText } from '@/components/onboarding/v2/RollingText';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Briefcase01Icon,
  Note01Icon,
  Search01Icon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { brandAssetUrl, brandSymbolUrl } from '@/lib/brandfetch';
import { StepHeader } from '@/components/onboarding/v2/StepHeader';
import { SEGMENT_GROUP, SEGMENT_ITEM, SegmentPill } from '@/components/onboarding/v2/fields';
import { PLANS, formatPlanPrice, quarterPerMonth, type PlanCaps, type PlanKey } from '@apply/core/plans';
import { cn } from '@/lib/utils';

type Logo = { name: string; domain: string; src?: string };

// Google products are assets of the google.com brand in Brandfetch.
const google = (assetId: string) => brandAssetUrl('id6O2oGzv-', assetId);

/** Accounts a feature connects to. Every brand mark comes from Brandfetch, by domain. */
const AI_TOOLS: Logo[] = [
  { name: 'Claude', domain: 'claude.ai' },
  { name: 'OpenAI', domain: 'openai.com' },
  { name: 'Gemini', domain: 'google.com', src: google('idYgLxDNTi') },
];
const MAIL_TOOLS: Logo[] = [{ name: 'Gmail', domain: 'google.com', src: google('idBP5ltu-a') }];
const CALENDAR_TOOLS: Logo[] = [{ name: 'Google Calendar', domain: 'google.com', src: google('idMX2_OMSc') }];

type Period = 'monthly' | 'quarterly';

/** Logos shown next to a feature name (they connect to these accounts). */
const FEATURE_LOGOS: Record<string, Logo[]> = {
  'AI connections': AI_TOOLS,
  'Reply tracking': MAIL_TOOLS,
  'Interview calendar sync': CALENDAR_TOOLS,
};

/** Tag, check chip and ink of each plan, from the design system tokens (same as /pricing). */
const PLAN_STYLE: Record<PlanKey, { tag: string; check: string }> = {
  free: { tag: 'bg-plan-free text-stone-950', check: 'bg-plan-free-check text-stone-950' },
  plus: { tag: 'bg-plan-plus text-stone-950 ring-1 ring-inset ring-violet-900/[0.08]', check: 'bg-plan-plus-check text-stone-950' },
  max: { tag: 'bg-plan-max text-plan-max-ink ring-1 ring-inset ring-plan-max-ink/[0.08]', check: 'bg-plan-max-check text-plan-max-ink' },
};

const CAPS: { key: keyof PlanCaps; icon: IconSvgElement; one: string; many: string }[] = [
  { key: 'applications', icon: Briefcase01Icon, one: 'application', many: 'applications' },
  { key: 'searchProfiles', icon: Search01Icon, one: 'search profile', many: 'search profiles' },
  { key: 'interviewTemplates', icon: Note01Icon, one: 'interview template', many: 'interview templates' },
];
const capValue = (n: number | null) => (n === null ? 'Unlimited' : String(n));
const capLabel = (c: (typeof CAPS)[number], n: number | null) => (n === 1 ? c.one : c.many);

/** Price per month for the billing period, as /pricing shows it. */
const perMonth = (p: (typeof PLANS)[number], period: Period) => (period === 'monthly' ? p.priceMonthly : quarterPerMonth(p.priceQuarterly));
const saving = Math.round((1 - PLANS[1].priceQuarterly / (PLANS[1].priceMonthly * 3)) * 100);

const LOGO_SIZE = 18;
const LOGO_OVERLAP = 6;

/**
 * Brand logos next to a feature name: small round chips with a light border, the logo contained inside (SVG marks are never cropped).
 * The first logo is in front; each following one is masked where the previous one overlaps it, so nothing shows through.
 */
function InlineLogos({ logos }: { logos: Logo[] }) {
  const mask = `radial-gradient(circle ${LOGO_SIZE / 2 + 1.5}px at ${LOGO_SIZE / 2 - (LOGO_SIZE - LOGO_OVERLAP)}px ${LOGO_SIZE / 2}px, transparent 98%, #000 100%)`;
  return (
    <span className="ml-1.5 flex items-center">
      {logos.map((l, i) => (
        <span
          key={l.name}
          title={l.name}
          className="relative flex shrink-0 items-center justify-center rounded-full border border-stone-300/80 p-[2.5px]"
          style={{ width: LOGO_SIZE, height: LOGO_SIZE, marginLeft: i === 0 ? 0 : -LOGO_OVERLAP, zIndex: logos.length - i, ...(i === 0 ? {} : { maskImage: mask, WebkitMaskImage: mask }) }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={l.src ?? brandSymbolUrl(l.domain)} alt={l.name} className="size-full object-contain" />
        </span>
      ))}
    </span>
  );
}

/** Plan name as a tag: Free neutral, Plus a soft violet, Max a soft pink-red (same as /pricing). */
function PlanTag({ plan, size = 'md' }: { plan: PlanKey; size?: 'sm' | 'md' }) {
  const name = PLANS.find((p) => p.key === plan)?.name;
  return (
    <span className={cn('inline-flex items-center rounded-full font-semibold tracking-tight', PLAN_STYLE[plan].tag, size === 'md' ? 'px-4 py-1 text-lg' : 'px-2.5 py-0.5 text-xs')}>
      {name}
    </span>
  );
}

/**
 * One plan, like the cards of /pricing (design system, 8 Dec 2026): a bright translucent card, the tag, the description
 * in Geist Mono, the price per month in Exposure, the three limits on faint rows, the features, then the button
 * (primary for Free, outlined for the paid plans). Plans are not purchasable yet: every button moves forward.
 */
function PlanCard({ plan, period, onSelect }: { plan: (typeof PLANS)[number]; period: Period; onSelect: (plan: string) => void }) {
  return (
    <li className="flex flex-col rounded-3xl border border-stone-200 bg-white/85 p-7 backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <PlanTag plan={plan.key} />
      </div>
      <p className="mt-3 font-mono text-[13px] [font-weight:500] text-pretty text-stone-600">{plan.tagline}</p>

      <p className="font-display mt-6 text-[44px] leading-none tabular-nums">
        <RollingText value={formatPlanPrice(perMonth(plan, period))} />
        <span className="ml-1 font-sans text-base tracking-normal text-stone-500">/mo</span>
      </p>

      <ul className="mt-6 space-y-1.5 text-[15px]">
        {CAPS.map((c) => (
          <li key={c.key} className="flex items-center gap-2.5 rounded-xl bg-stone-950/[0.03] px-3 py-2">
            <HugeiconsIcon icon={c.icon} size={17} strokeWidth={1.8} className="shrink-0 text-stone-500" aria-hidden />
            <span>
              <strong className="font-semibold">{capValue(plan.caps[c.key])}</strong> {capLabel(c, plan.caps[c.key])}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex-1">
        {plan.intro && <p className="mb-3 text-[15px] text-stone-600">{plan.intro}</p>}
        <ul className="space-y-2 text-[15px]">
          {plan.features.map((f) => (
            <li key={f} className="flex items-center gap-2.5">
              <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2} className="shrink-0 text-stone-950" aria-hidden />
              <span className="flex items-center">
                {f}
                {FEATURE_LOGOS[f] && <InlineLogos logos={FEATURE_LOGOS[f]} />}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Button
        variant={plan.key === 'free' ? 'default' : 'outline'}
        size="lg"
        className={cn('mt-8 h-[50px] w-full rounded-full text-base font-semibold', plan.key === 'free' ? 'hover:bg-(--button-primary-hover)' : 'border-2 border-stone-950/20 bg-white/70 hover:bg-white')}
        onClick={() => onSelect(plan.key)}
      >
        {`Start with ${plan.name}`}
      </Button>
    </li>
  );
}

/** Every feature once, with the first plan that brings it, then included in the plans after it. */
const FEATURE_ROWS = (() => {
  const seen = new Set<string>();
  return PLANS.flatMap((p, i) => p.features.filter((f) => !seen.has(f) && seen.add(f)).map((name) => ({ name, from: i })));
})();

/**
 * Full comparison, like "Plans and features" on /pricing: left-aligned, one column per plan headed by its tag, the
 * limits first, then each feature with a check on the plan's flat colour or a pale dash. A real table.
 */
function ComparisonTable() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);
  const cell = 'border-b border-stone-950/[0.06] py-3 text-center';
  return (
    <div ref={ref} className="mx-auto mt-6 max-w-5xl scroll-mt-8 pb-20">
      <table className="w-full table-fixed border-collapse text-left text-[15px]">
        <caption className="font-display mb-6 text-left text-[34px] leading-tight">Plans and features</caption>
        <thead>
          <tr>
            <th scope="col" className="w-[40%] pb-4"><span className="sr-only">Feature</span></th>
            {PLANS.map((p) => (
              <th key={p.key} scope="col" className="pb-4 text-center">
                <PlanTag plan={p.key} size="sm" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CAPS.map((c) => (
            <tr key={c.key}>
              <th scope="row" className="border-b border-stone-950/[0.06] py-3 pr-4 font-semibold">{c.many.charAt(0).toUpperCase() + c.many.slice(1)}</th>
              {PLANS.map((p) => (
                <td key={p.key} className={cn(cell, 'font-semibold tabular-nums')}>{capValue(p.caps[c.key])}</td>
              ))}
            </tr>
          ))}
          {FEATURE_ROWS.map((f) => (
            <tr key={f.name}>
              <th scope="row" className="border-b border-stone-950/[0.06] py-3 pr-4 font-normal">{f.name}</th>
              {PLANS.map((p, i) => (
                <td key={p.key} className={cell}>
                  {i >= f.from ? (
                    <span className={cn('mx-auto flex size-6 items-center justify-center rounded-full', PLAN_STYLE[p.key].check)}>
                      <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.5} aria-label="Included" />
                    </span>
                  ) : (
                    <span className="mx-auto block h-[1.5px] w-3.5 rounded-full bg-stone-950/25" aria-label="Not included" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Final step. Plans are not purchasable yet: each "Start with" button moves forward. Same plans as /pricing. */
export function PlanStep({ onSelect }: { onSelect: (plan: string) => void }) {
  const [period, setPeriod] = useState<Period>('monthly');
  const [compare, setCompare] = useState(false);

  return (
    <>
      <StepHeader title="Choose the plan that fits your search." subtitle="Start free and upgrade whenever you need more." />
      <div className="mb-8 flex justify-center">
        <ToggleGroup spacing={1} className={SEGMENT_GROUP} value={[period]} onValueChange={(v) => v[0] && setPeriod(v[0] as Period)} aria-label="Billing period">
          {(['monthly', 'quarterly'] as const).map((p) => (
            <ToggleGroupItem key={p} value={p} className={cn(SEGMENT_ITEM, 'relative h-10 px-5 text-sm')}>
              {period === p && <SegmentPill group="period" />}
              {p === 'monthly' ? 'Monthly' : 'Quarterly'}
              {p === 'quarterly' && (
                <span className="absolute -top-3 -right-4 rotate-6 rounded-full bg-wash-mint px-2 py-0.5 font-mono text-[11px] [font-weight:500] text-stone-900">-{saving}%</span>
              )}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <ul className="mx-auto grid max-w-6xl list-none grid-cols-1 gap-6 md:grid-cols-3">
        {PLANS.map((p) => (
          <PlanCard key={p.key} plan={p} period={period} onSelect={onSelect} />
        ))}
      </ul>
      <div className="mt-8 flex justify-center pb-6">
        <Button
          variant="ghost"
          size="lg"
          className="font-semibold hover:bg-stone-950/[0.05]"
          onClick={() => {
            if (compare) window.scrollTo({ top: 0, behavior: 'smooth' });
            setCompare(!compare);
          }}
        >
          {compare ? 'Hide plan comparison' : 'See full plan comparison'}
          <HugeiconsIcon icon={compare ? ArrowUp01Icon : ArrowDown01Icon} size={16} strokeWidth={2} />
        </Button>
      </div>
      <AnimatePresence initial={false}>
        {compare && (
          <motion.div
            key="comparison"
            initial={false}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden"
          >
            <ComparisonTable />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
