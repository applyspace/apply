'use client';

import { useRef, useState } from 'react';
import { cn } from '@/site/lib/cn';

const OPTIONS = [
  { key: 'monthly', label: 'Monthly' },
  { key: 'quarterly', label: 'Quarterly' },
] as const;

/**
 * Monthly or quarterly billing (founder, 8 Dec 2026), in place of the pricing subtitle. It sets `data-billing` on the
 * closest `[data-billing]` wrapper, and site.css shows the matching price in every plan card (both are server-rendered,
 * so nothing moves and the page works without JavaScript on the monthly prices). `saving` is the quarterly saving in
 * percent, shown as a badge on Quarterly (founder, 8 Dec 2026: "-16%").
 */
export function BillingToggle({ saving = 0 }: { saving?: number }) {
  const [value, setValue] = useState<'monthly' | 'quarterly'>('monthly');
  const ref = useRef<HTMLDivElement>(null);
  const pick = (v: 'monthly' | 'quarterly') => {
    setValue(v);
    const scope = ref.current?.closest<HTMLElement>('[data-billing]');
    if (scope) scope.dataset.billing = v;
  };
  return (
    <div ref={ref} role="radiogroup" aria-label="Billing period" className="billing-toggle mx-auto mt-6 inline-flex rounded-full bg-stone-900/[0.05] p-1">
      {OPTIONS.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={value === o.key}
          onClick={() => pick(o.key)}
          className={cn('inline-flex h-9 items-center gap-2 rounded-full px-4 font-mono text-[13px] font-medium transition-colors', value === o.key ? 'bg-white text-stone-950 shadow-[0_1px_2px_rgb(28_25_23/0.08),0_0_0_1px_rgb(28_25_23/0.06)]' : 'text-stone-600 hover:text-stone-950')}
        >
          {o.label}
          {/* A soft tint with dark text of the same hue, like the plan tags. */}
          {o.key === 'quarterly' && saving > 0 && <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[11px] leading-none text-emerald-800">-{saving}%</span>}
        </button>
      ))}
    </div>
  );
}
