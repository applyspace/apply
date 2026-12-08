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
 * so nothing moves and the page works without JavaScript on the monthly prices).
 */
export function BillingToggle() {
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
          className={cn('h-9 rounded-full px-4 font-mono text-[13px] font-medium transition-colors', value === o.key ? 'bg-white text-stone-950 shadow-[0_1px_2px_rgb(28_25_23/0.08),0_0_0_1px_rgb(28_25_23/0.06)]' : 'text-stone-600 hover:text-stone-950')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
