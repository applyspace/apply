'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/site/lib/cn';
import { track } from '@/site/lib/track';

export type Billing = 'monthly' | 'quarterly';

const OPTIONS = [
  { key: 'monthly', label: 'Monthly' },
  { key: 'quarterly', label: 'Quarterly' },
] as const;

const BillingContext = createContext<{ billing: Billing; setBilling: (v: Billing) => void }>({ billing: 'monthly', setBilling: () => {} });

/**
 * The billing period picked on /pricing, shared by the selector and the plan prices (RollingPrice). Monthly until the
 * visitor picks, so the server renders the monthly prices and the page reads right without JavaScript.
 */
export function BillingScope({ children }: { children: ReactNode }) {
  const [billing, setBilling] = useState<Billing>('monthly');
  const value = useMemo(() => ({ billing, setBilling }), [billing]);
  return (
    <BillingContext value={value}>
      <div data-billing={billing}>{children}</div>
    </BillingContext>
  );
}

/** The billing period in force: monthly outside a BillingScope. */
export function useBilling() {
  return useContext(BillingContext).billing;
}

/**
 * Monthly or quarterly billing (founder, 8 Dec 2026), in place of the pricing subtitle. It sets the period of the
 * enclosing BillingScope, and every plan price follows. `saving` is the quarterly saving in percent, shown as a badge
 * on Quarterly (founder, 8 Dec 2026: "-16%").
 */
export function BillingToggle({ saving = 0 }: { saving?: number }) {
  const { billing, setBilling } = useContext(BillingContext);
  return (
    <div role="radiogroup" aria-label="Billing period" className="billing-toggle mx-auto mt-6 inline-flex rounded-full bg-stone-900/[0.05] p-1">
      {OPTIONS.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={billing === o.key}
          onClick={() => {
            if (billing !== o.key) track('pricing_period_changed', { period: o.key });
            setBilling(o.key);
          }}
          className={cn('relative inline-flex h-9 items-center rounded-full px-4 font-mono text-[13px] font-medium transition-colors', billing === o.key ? 'bg-white text-stone-950 shadow-[0_1px_2px_rgb(28_25_23/0.08),0_0_0_1px_rgb(28_25_23/0.06)]' : 'text-stone-700 hover:text-stone-950')}
        >
          {o.label}
          {/* A label pinned on the top right corner (founder, 8 Dec 2026), soft tint with dark text like the plan tags. */}
          {o.key === 'quarterly' && saving > 0 && (
            <span className="pointer-events-none absolute -top-3 -right-4 rotate-6 rounded-md bg-emerald-100 px-1.5 py-1 text-[11px] leading-none font-semibold text-emerald-800 shadow-[0_1px_2px_rgb(28_25_23/0.08),0_0_0_1px_rgb(6_95_70/0.12)]">
              -{saving}%
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
