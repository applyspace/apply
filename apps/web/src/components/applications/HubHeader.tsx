'use client';

import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { useRef, useState } from 'react';
import { Cancel01Icon, Clock01Icon, FilterHorizontalIcon, KanbanIcon, MapsLocation01Icon, Search01Icon } from '@hugeicons/core-free-icons';
import { motion } from 'motion/react';
import type { ApplicationStatus } from '@apply/core/applications';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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

/** Quiet round icon button of the toolbar. */
const ICON_BUTTON =
  'relative inline-flex size-8 items-center justify-center rounded-full text-stone-500 outline-none transition-colors hover:bg-stone-100 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 data-popup-open:bg-stone-100 data-popup-open:text-foreground';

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

  const [searchOpen, setSearchOpen] = useState(filters.query !== '');
  const searchRef = useRef<HTMLInputElement>(null);
  const showSearch = searchOpen || filters.query !== '';
  const activeFilters = filters.statuses.length + (filters.attention ? 1 : 0);

  return (
    <header className="flex flex-col gap-4">
      <div className="flex items-center gap-2.5">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{t.title}</h1>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-xs font-medium tabular-nums',
            nearCap ? 'bg-amber-50 text-amber-700' : 'bg-muted text-muted-foreground',
          )}
        >
          {t.cap(used, cap)}
        </span>
      </div>

      {/* Toolbar: views on the left; filter, search and New on the right. */}
      <div className="flex items-center justify-between gap-3">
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

        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={t.filter}
              title={t.filter}
              className={cn(ICON_BUTTON, activeFilters > 0 && 'text-foreground')}
            >
              <HugeiconsIcon icon={FilterHorizontalIcon} size={17} />
              {activeFilters > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-foreground text-[10px] font-medium text-background tabular-nums">
                  {activeFilters}
                </span>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>{t.filterStatus}</DropdownMenuLabel>
                {HUB_STATUSES.map((s) => (
                  <DropdownMenuCheckboxItem
                    key={s}
                    checked={filters.statuses.includes(s)}
                    onCheckedChange={() => toggleStatus(s)}
                    closeOnClick={false}
                  >
                    <StatusIcon status={s} />
                    <span className="flex-1">{t.statuses[s]}</span>
                    <span className="text-xs tabular-nums text-muted-foreground">{counts[s]}</span>
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={filters.attention}
                onCheckedChange={() => onFiltersChange({ ...filters, attention: !filters.attention })}
                closeOnClick={false}
              >
                <HugeiconsIcon icon={Clock01Icon} size={14} className="text-amber-600" />
                {t.needsAttention}
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* The search opens in place of its icon. */}
          <div
            className={cn(
              'flex h-8 items-center overflow-hidden rounded-full transition-[width,background-color] duration-200',
              showSearch ? 'w-56 bg-stone-100/80' : 'w-8',
            )}
          >
            <button
              type="button"
              aria-label={t.search}
              title={t.search}
              onClick={() => {
                setSearchOpen(true);
                requestAnimationFrame(() => searchRef.current?.focus());
              }}
              className={cn(ICON_BUTTON, 'shrink-0', showSearch && 'pointer-events-none hover:bg-transparent')}
            >
              <HugeiconsIcon icon={Search01Icon} size={17} />
            </button>
            {showSearch && (
              <>
                <input
                  ref={searchRef}
                  value={filters.query}
                  onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
                  onBlur={() => filters.query === '' && setSearchOpen(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      onFiltersChange({ ...filters, query: '' });
                      setSearchOpen(false);
                    }
                  }}
                  placeholder={t.searchShort}
                  aria-label={t.search}
                  className="h-full min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
                />
                {filters.query !== '' && (
                  <button
                    type="button"
                    aria-label={t.clearSearch}
                    onClick={() => {
                      onFiltersChange({ ...filters, query: '' });
                      setSearchOpen(false);
                    }}
                    className="mr-2 text-muted-foreground hover:text-foreground"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={14} />
                  </button>
                )}
              </>
            )}
          </div>

          {actions && <div className="ml-2">{actions}</div>}
        </div>
      </div>
    </header>
  );
}
