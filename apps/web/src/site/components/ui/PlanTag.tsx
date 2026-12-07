import { cn } from '@/site/lib/cn';
import type { PlanKey } from '@/site/content/types';

export const PLAN_STYLES: Record<PlanKey, { tag: string; tint: string }> = {
  free: { tag: 'bg-stone-100 text-stone-950', tint: 'bg-stone-50' },
  plus: { tag: 'bg-stone-950 text-white', tint: 'bg-stone-50' },
  max: { tag: 'bg-stone-100 text-stone-950', tint: 'bg-stone-50' },
};

/** Plan name as a tag in the site's neutral palette (founder, 7 Dec 2026): Plus, the highlighted plan, in ink. */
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
