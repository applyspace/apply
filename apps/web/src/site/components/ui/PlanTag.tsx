import { cn } from '@/site/lib/cn';
import type { PlanKey } from '@/site/content/types';

/**
 * Per plan: the tag, and the flat chip behind a check in the plan comparison of /pricing (founder, 8 Dec 2026: no
 * gradient on the checks).
 */
export const PLAN_STYLES: Record<PlanKey, { tag: string; check: string }> = {
  free: { tag: 'bg-stone-100 text-stone-950', check: 'bg-stone-200/80 text-stone-950' },
  // Plus and Max tags: a flat soft violet and a flat soft pink-red, no gradient (founder, 8 Dec 2026) (.plan-tag-*).
  plus: { tag: 'plan-tag-plus text-stone-950', check: 'bg-[#ede9fe] text-stone-950' },
  max: { tag: 'plan-tag-max text-[#6b1530]', check: 'bg-[#fde0e6] text-[#6b1530]' },
};

/** Plan name as a tag: Free neutral, Plus a soft violet, Max a soft pink-red (founder, 8 Dec 2026). */
export function PlanTag({ plan, label, size = 'md', className }: { plan: PlanKey; label: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-semibold tracking-tight',
        PLAN_STYLES[plan].tag,
        size === 'sm' && 'px-2.5 py-0.5 text-xs',
        size === 'md' && 'px-4 py-1 text-lg',
        size === 'lg' && 'px-5 py-1.5 text-2xl',
        className,
      )}
    >
      {label}
    </span>
  );
}
