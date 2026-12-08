import { cn } from '@/site/lib/cn';
import type { PlanKey } from '@/site/content/types';

/**
 * Per plan: the tag, the light tint of its column in the plan comparison of /pricing, and the flat chip behind a check
 * there (founder, 8 Dec 2026: no gradient on the checks).
 */
export const PLAN_STYLES: Record<PlanKey, { tag: string; tint: string; check: string }> = {
  free: { tag: 'bg-stone-100 text-stone-950', tint: 'bg-stone-50', check: 'bg-stone-200/80 text-stone-950' },
  // Plus and Max tags carry a soft two-stop gradient (founder, 8 Dec 2026): a violet, then pink-red (.plan-tag-*).
  plus: { tag: 'plan-tag-plus text-stone-950', tint: 'bg-[#f5f3ff]', check: 'bg-[#ede9fe] text-stone-950' },
  max: { tag: 'plan-tag-max text-[#6b1530]', tint: 'bg-[#fef5f7]', check: 'bg-[#fde0e6] text-[#6b1530]' },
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
