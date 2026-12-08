import { HugeiconsIcon } from '@hugeicons/react';
import { Briefcase01Icon, Note01Icon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { BilledNote, RollingPrice } from '@/site/components/sections/RollingPrice';
import { PlanTag } from '@/site/components/ui/PlanTag';
import { buttonStyles } from '@/site/components/ui/buttonStyles';
import type { PricingPlan } from '@/site/content/types';
import { ui } from '@/site/content/ui';
import { brandAssetUrl, brandLogoMarkUrl, brandSymbolUrl } from '@/lib/brandfetch';
import { cn } from '@/site/lib/cn';
import type { Locale } from '@/site/lib/i18n';
import { appHref } from '@/site/lib/links';

const money = (n: number) => (n === 0 ? '$0' : `$${n.toFixed(2)}`);
/** A quarter's price per month, to the cent: the big price always stays per month, so quarterly shows the saving. */
const quarterPerMonth = (quarter: number) => Math.round((quarter / 3) * 100) / 100;

// Google products are assets of the google.com brand in Brandfetch (same marks as the home's Integrations section).
const google = (asset: string) => brandAssetUrl('id6O2oGzv-', asset);

/**
 * Logos next to the features that connect to an outside account (founder, 8 Dec 2026, as in the app's onboarding):
 * only the services Apply really integrates with. Matched on the feature text, so Sanity copy keeps working.
 */
const FEATURE_LOGOS: { match: RegExp; logos: { name: string; src: string }[] }[] = [
  {
    match: /^AI (integrations|connections)/i,
    logos: [
      { name: 'Claude', src: brandSymbolUrl('claude.ai') },
      { name: 'ChatGPT', src: brandSymbolUrl('openai.com') },
      { name: 'Gemini', src: google('idYgLxDNTi') },
    ],
  },
  {
    match: /^Reply tracking/i,
    logos: [
      { name: 'Gmail', src: google('idBP5ltu-a') },
      { name: 'Outlook', src: brandLogoMarkUrl('outlook.com') },
    ],
  },
  {
    match: /calendar sync/i,
    logos: [
      { name: 'Google Calendar', src: google('idMX2_OMSc') },
      { name: 'Outlook', src: brandLogoMarkUrl('outlook.com') },
    ],
  },
];

export function PlanCards({ locale, plans, variant }: { locale: Locale; plans: PricingPlan[]; variant: 'compact' | 'full' }) {
  const t = ui[locale];
  const cap = (n: number | null) => (n === null ? t.unlimited : String(n));
  if (variant === 'compact') return <PlanTeaser locale={locale} plans={plans} />;

  return (
    <ul className="mx-auto grid max-w-[1280px] list-none gap-6 px-4 sm:px-6 md:grid-cols-3">
      {plans.map((p) => (
        // White cards with one contour for all three; the colour lives in the plan tag (founder, 8 Dec 2026).
        <li key={p.key} className="relative isolate flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white p-7">
          <div className="flex items-center gap-2">
            <PlanTag plan={p.key} label={t.planTag[p.key]} size="md" />
          </div>
          {/* The plan's description in Geist Mono (founder, 8 Dec 2026). */}
          <p className="mt-3 font-mono text-[13px] text-pretty text-stone-600">{p.tagline}</p>

          {p.priceVisible && (
            // The billing selector of /pricing picks the price, always shown per month (8 Dec 2026): quarterly is the
            // quarter's price divided by three, so its digits roll down to it (RollingPrice). The line under it says how
            // the plan is billed; Free has none, but the line keeps its height so the three cards stay aligned.
            <>
              <p className="font-display mt-6 text-[44px] leading-none tabular-nums">
                <RollingPrice
                  monthly={{ value: p.priceMonthly, amount: money(p.priceMonthly), unit: t.perMonth }}
                  quarterly={{ value: quarterPerMonth(p.priceQuarterly), amount: money(quarterPerMonth(p.priceQuarterly)), unit: t.perMonth }}
                />
              </p>
              <p className="mt-2 min-h-5 font-mono text-[12px] leading-5 text-stone-600">
                {p.priceMonthly > 0 && <BilledNote monthly={t.billedMonthly} quarterly={t.billedQuarterly(money(p.priceQuarterly))} />}
              </p>
            </>
          )}

          {/* Each limit with its icon, on a small row of its own rather than between rules (founder, 8 Dec 2026). */}
          <ul className="mt-6 space-y-1.5 text-[15px]">
            <CapRow icon={Briefcase01Icon} value={cap(p.caps.applications)} label={p.caps.applications === 1 ? t.application : t.applications} />
            {variant === 'full' && (
              <>
                <CapRow icon={Search01Icon} value={cap(p.caps.searchProfiles)} label={p.caps.searchProfiles === 1 ? t.searchProfile : t.searchProfiles} />
                <CapRow icon={Note01Icon} value={cap(p.caps.interviewTemplates)} label={p.caps.interviewTemplates === 1 ? t.interviewTemplate : t.interviewTemplates} />
              </>
            )}
          </ul>

          {variant === 'full' && (
            <div className="mt-6 flex-1">
              {p.intro && <p className="mb-3 text-[15px] text-stone-600">{p.intro}</p>}
              <ul className="space-y-2 text-[15px]">
                {p.features.map((f) => {
                  const logos = FEATURE_LOGOS.find((l) => l.match.test(f))?.logos;
                  return (
                    <li key={f} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center text-stone-950">
                        <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2} aria-hidden />
                      </span>
                      <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                        {/* The logos name the services, so the list in brackets goes (it stays for screen readers). */}
                        {logos ? f.replace(/\s*\(.*\)\s*$/, '') : f}
                        {logos && (
                          // The first logo on top, the next ones tucked behind it; a hairline, no white ring (founder, 8 Dec 2026).
                          <span className="isolate flex -space-x-1.5" role="img" aria-label={logos.map((l) => l.name).join(', ')}>
                            {logos.map((l, i) => (
                              <span
                                key={l.name}
                                className="relative flex size-6 items-center justify-center overflow-hidden rounded-full bg-white outline-1 -outline-offset-1 outline-stone-900/10"
                                style={{ zIndex: logos.length - i }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element -- tiny brand mark from Brandfetch's CDN, never recoloured */}
                                <img src={l.src} alt="" loading="lazy" decoding="async" className="size-4 object-contain" />
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {variant === 'full' && (
            <a href={appHref('/login', `pricing-${p.key}`)} className={buttonStyles(p.key === 'free' ? 'primary' : 'secondary', 'lg', 'mt-8 w-full')}>
              {/* "Start with <plan>" on every card (founder, 8 Dec 2026), whatever the CMS says. */}
              {`Start with ${p.name}`}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/** One plan limit on a very light row, just visible on the white card (founder, 8 Dec 2026: lighter than stone-100). */
function CapRow({ icon, value, label }: { icon: typeof Tick02Icon; value: string; label: string }) {
  return (
    <li className="flex items-center gap-2.5 rounded-xl bg-stone-50 px-3 py-2">
      <span className="flex size-5 shrink-0 items-center justify-center text-stone-500">
        <HugeiconsIcon icon={icon} size={17} strokeWidth={1.8} aria-hidden />
      </span>
      <span>
        <strong className="font-semibold">{value}</strong> {label}
      </span>
    </li>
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
