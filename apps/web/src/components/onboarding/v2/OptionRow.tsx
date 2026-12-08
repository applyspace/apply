'use client';

import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { Checkbox } from '@/components/ui/checkbox';
import { CARD, CARD_ON } from '@/components/onboarding/v2/fields';
import { cn } from '@/lib/utils';

export type OptionTone = 'amber' | 'sky' | 'stone';

// Design system (8 Dec 2026): one translucent card for every tone; the tone only colours the icon tile, with a pale
// pastel fill (tokens.css --color-wash-*). The selected row turns white with the plum ring and a plum check.
const TONES: Record<OptionTone, string> = {
  amber: 'bg-wash-butter',
  sky: 'bg-wash-sky',
  stone: 'bg-stone-100',
};

/** A full-width selectable row: icon, title, description, checkbox. Used one under the other. */
export function OptionRow({
  icon,
  title,
  description,
  tone,
  selected,
  onSelect,
}: {
  icon: IconSvgElement;
  title: string;
  description: string;
  tone: OptionTone;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-5 rounded-[2rem] px-7 py-6 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30',
        selected ? CARD_ON : CARD,
      )}
    >
      <span className={cn('flex size-14 shrink-0 items-center justify-center rounded-2xl', TONES[tone], 'text-stone-900')}>
        <HugeiconsIcon icon={icon} size={28} strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xl font-medium">{title}</span>
        <span className="block text-base text-muted-foreground">{description}</span>
      </span>
      <Checkbox checked={selected} tabIndex={-1} aria-hidden className="pointer-events-none size-6 rounded-full bg-stone-950/[0.06]" />
    </button>
  );
}
