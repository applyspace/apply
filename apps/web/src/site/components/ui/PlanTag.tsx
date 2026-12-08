import { cn } from '@/site/lib/cn';
import type { PlanKey } from '@/site/content/types';

export const PLAN_STYLES: Record<PlanKey, { tag: string; tint: string }> = {
  free: { tag: 'bg-stone-100 text-stone-950', tint: 'bg-stone-50' },
  // Plus and Max tags carry a colour wash drawn like the page background (founder, 8 Dec 2026): blue, then pink-red.
  plus: { tag: 'plan-tag-plus text-[#13315c]', tint: 'bg-stone-50' },
  max: { tag: 'plan-tag-max text-[#6b1530]', tint: 'bg-stone-50' },
};

/** Plan name as a tag: Free neutral, Plus a blue wash, Max a pink-red wash (founder, 8 Dec 2026). */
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
