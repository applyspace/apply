'use client';

import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { KanbanIcon, MapsLocation01Icon, Search01Icon } from '@hugeicons/core-free-icons';
import { motion } from 'motion/react';
import type { ApplicationStatus } from '@apply/core/applications';
import { Input } from '@/components/ui/input';
import { HUB_LAYOUTS, HUB_STATUSES, type HubFilters, type HubLayout } from '@/lib/applicationsHub';
import { useHubT } from '@/lib/applicationsI18n';
import { cn } from '@/lib/utils';
import { StatusIcon } from './StatusIcon';

const stroke = { stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: '1.5' } as const;

/** A table: a frame, a header row and a first column. */
const TableGridIcon: IconSvgElement = [
  ['rect', { x: '3', y: '4', width: '18', height: '16', rx: '3', ...stroke, key: '0' }],
  ['path', { d: 'M3 9.5H21M3 14.75H21M9 9.5V20', ...stroke, key: '1' }],
];

/** A timeline: three staggered bars, one under the other. */
const TimelineBarsIcon: IconSvgElement = [['path', { d: 'M4 6.5H13M8 12H18M11 17.5H20', ...stroke, strokeWidth: '2.5', key: '0' }]];

const LAYOUT_ICON: Record<HubLayout, IconSvgElement> = {
  board: KanbanIcon,
  table: TableGridIcon,
  timeline: TimelineBarsIcon,
  map: MapsLocation01Icon,
};

/** Soft chip look shared by the view switch and the filters: a white chip on a light grey track. */
const CHIP_ON = 'bg-background text-foreground shadow-[0_1px_3px_rgb(28_25_23/0.1)] ring-1 ring-stone-900/[0.06]';

/** Title, plan meter, layout switcher, search and status chips: shared by every layout. */
export function HubHeader({
  used,
  cap,
  layout,
  availableLayouts,
  onLayoutChange,
  filters,
  onFiltersChange,
  counts,
  actions,
}: {
  used: number;
  cap: number | null;
  layout: HubLayout;
  availableLayouts: readonly HubLayout[];
  onLayoutChange: (layout: HubLayout) => void;
  filters: HubFilters;
  onFiltersChange: (filters: HubFilters) => void;
  counts: Record<ApplicationStatus, number>;
  /** Right-aligned buttons (for example "New application"). */
  actions?: React.ReactNode;
}) {
  const { t } = useHubT();
  const nearCap = cap !== null && used >= Math.ceil(cap * 0.9);

  function toggleStatus(status: ApplicationStatus) {
    const statuses = filters.statuses.includes(status)
      ? filters.statuses.filter((s) => s !== status)
      : [...filters.statuses, status];
    onFiltersChange({ ...filters, statuses });
  }

  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{t.title}</h1>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-xs font-medium tabular-nums',
              nearCap
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                : 'bg-muted text-muted-foreground',
            )}
          >
            {t.cap(used, cap)}
          </span>
        </div>

        <div className="relative w-full sm:w-64">
          <HugeiconsIcon
            icon={Search01Icon}
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={filters.query}
            onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
            placeholder={t.search}
            aria-label={t.search}
            className="h-8 rounded-full border-transparent bg-stone-100/80 pl-9 text-[13px] shadow-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label={t.layoutLabel}
            className="flex items-center gap-1 rounded-full bg-stone-100/80 p-0.5 ring-1 ring-stone-900/[0.04]"
          >
            {HUB_LAYOUTS.map((l) => {
              const available = availableLayouts.includes(l);
              const on = layout === l;
              return (
                <button
                  key={l}
                  type="button"
                  disabled={!available}
                  aria-pressed={on}
                  title={available ? t.layouts[l] : `${t.layouts[l]} - ${t.layoutSoon}`}
                  onClick={() => onLayoutChange(l)}
                  className={cn(
                    'relative inline-flex h-8 items-center rounded-full px-3 text-[13px] font-medium outline-none transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-40',
                    on ? 'text-foreground' : 'text-stone-600 hover:text-foreground',
                  )}
                >
                  {/* The white chip slides to the selected view. */}
                  {on && (
                    <motion.span
                      aria-hidden
                      layoutId="hub-layout-pill"
                      transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
                      className={cn('absolute inset-0 rounded-full', CHIP_ON)}
                    />
                  )}
                  <span className="relative inline-flex items-center gap-1.5">
                    <HugeiconsIcon icon={LAYOUT_ICON[l]} size={15} strokeWidth={1.8} />
                    <span className="hidden sm:inline">{t.layouts[l]}</span>
                    <span className="sr-only sm:hidden">{t.layouts[l]}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {actions}
        </div>
        <span aria-hidden className="mx-1 hidden h-5 w-px bg-stone-200 sm:block" />
        {HUB_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={filters.statuses.includes(s)}
            onClick={() => toggleStatus(s)}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors',
              filters.statuses.includes(s) ? CHIP_ON : 'bg-stone-100/80 text-stone-600 hover:text-foreground',
            )}
          >
            <StatusIcon status={s} size={13} />
            {t.statusesShort[s]}
            <span className="tabular-nums opacity-70">{counts[s]}</span>
          </button>
        ))}
        <button
          type="button"
          aria-pressed={filters.attention}
          onClick={() => onFiltersChange({ ...filters, attention: !filters.attention })}
          className={cn(
            'inline-flex h-8 items-center rounded-full px-3 text-xs font-medium transition-colors',
            filters.attention ? 'bg-amber-100 text-amber-800' : 'bg-stone-100/80 text-stone-600 hover:text-foreground',
          )}
        >
          {t.needsAttention}
        </button>
      </div>
    </header>
  );
}
