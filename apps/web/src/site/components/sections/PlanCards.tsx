import { HugeiconsIcon } from '@hugeicons/react';
import { Briefcase01Icon, Note01Icon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { PlanTag } from '@/site/components/ui/PlanTag';
import { buttonStyles } from '@/site/components/ui/buttonStyles';
import type { PricingPlan } from '@/site/content/types';
import { ui } from '@/site/content/ui';
import { brandAssetUrl, brandLogoMarkUrl, brandSymbolUrl } from '@/lib/brandfetch';
import { cn } from '@/site/lib/cn';
import type { Locale } from '@/site/lib/i18n';
import { appHref } from '@/site/lib/links';

const money = (n: number) => (n === 0 ? '$0' : `$${n.toFixed(2)}`);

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

/** White cards; the colour lives in the plan tag (founder, 8 Dec 2026). Plus keeps a slightly darker contour. */
const CARD: Record<string, string> = {
  free: 'border border-stone-200 bg-white',
  plus: 'border border-stone-300 bg-white',
  max: 'border border-stone-200 bg-white',
};

export function PlanCards({ locale, plans, variant }: { locale: Locale; plans: PricingPlan[]; variant: 'compact' | 'full' }) {
  const t = ui[locale];
  const cap = (n: number | null) => (n === null ? t.unlimited : String(n));
  if (variant === 'compact') return <PlanTeaser locale={locale} plans={plans} />;

  return (
    <ul className="mx-auto grid max-w-[1280px] list-none gap-6 px-4 sm:px-6 md:grid-cols-3">
      {plans.map((p) => (
        <li key={p.key} className={cn('relative isolate flex flex-col overflow-hidden rounded-3xl p-7', CARD[p.key] ?? CARD.free)}>
          <div className="flex items-center gap-2">
            <PlanTag plan={p.key} label={t.planTag[p.key]} size="md" />
          </div>
          <p className="mt-3 text-[15px] text-stone-600">{p.tagline}</p>

          {p.priceVisible && (
            // Both prices are rendered; the billing selector of /pricing shows one (data-billing, site.css).
            <p className="font-display mt-6 text-[44px] leading-none tabular-nums">
              <span className="billing-monthly">
                {money(p.priceMonthly)}
                <span className="ml-1 font-sans text-base tracking-normal text-stone-600">{t.perMonth}</span>
              </span>
              <span className="billing-quarterly">
                {money(p.priceQuarterly)}
                <span className="ml-1 font-sans text-base tracking-normal text-stone-600">{t.perQuarter}</span>
              </span>
            </p>
          )}

          {/* Each limit with its icon (founder, 8 Dec 2026). */}
          <ul className="mt-6 divide-y divide-stone-200 border-y border-stone-200 text-[15px]">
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
                          <span className="flex -space-x-1.5" role="img" aria-label={logos.map((l) => l.name).join(', ')}>
                            {logos.map((l) => (
                              <span key={l.name} className="flex size-6 items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-white shadow-[0_0_0_3px_rgb(28_25_23/0.06)]">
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

function CapRow({ icon, value, label }: { icon: typeof Tick02Icon; value: string; label: string }) {
  return (
    <li className="flex items-center gap-2.5 py-2.5">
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
