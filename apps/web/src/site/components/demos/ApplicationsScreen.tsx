import { BoardView, type BoardViewProps } from './BoardView';
import type { HubViewKey } from './copy';
import type { PlaceKey } from './data';
import dynamic from 'next/dynamic';
import { TableView, TimelineView, type Sort, type SortKey, type TimelinePick } from './HubViews';
import { AppWindow, Icon, PageHeader, VIEW_SWITCH, type DemoIconName } from './parts';
import * as motion from 'motion/react-client';
import { cn } from '@/site/lib/cn';

/** The map (its base map and pins) is its own chunk, fetched when the visitor opens the Map view (N3). */
const MapView = dynamic(() => import('./MapView').then((m) => m.MapView), { loading: () => <div className="h-full" /> });

export type HubViewItem = { key: HubViewKey; label: string; icon: DemoIconName; caption?: string };

export type ApplicationsScreenProps = {
  views: HubViewItem[];
  active: HubViewKey;
  figure?: number;
  figureLabel: string;
  board: BoardViewProps;
  sort: Sort;
  pick: TimelinePick;
  place: PlaceKey;
  message?: string;
  /** Home (founder, 7 Dec 2026): no app sidebar and no caption, the view switch sits in the window's header. */
  bare?: boolean;
  /** With `bare`: the view switch sits above the window, centred and full size, in place of the section's lead. */
  tabsAbove?: boolean;
  onTab?: (key: HubViewKey) => void;
  onTabKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  onSort?: (key: SortKey) => void;
  onPick?: (p: TimelinePick) => void;
  onPlace?: (p: PlaceKey) => void;
};

/**
 * Applications hub demo: a segmented control (ARIA tabs) above one product window; the four layouts render the
 * same applications, so a card moved on the Board shows its new status in the Table, Timeline and Map.
 */
/** The product's toolbar, at the right of the page title: filter and search icons, then New (still, not clickable). */
function HubTools() {
  return (
    <div aria-hidden className="ml-auto flex items-center gap-1 text-stone-500">
      <span className="flex size-8 items-center justify-center">
        <Icon name="filter" size={16} />
      </span>
      <span className="flex size-8 items-center justify-center">
        <Icon name="search" size={16} />
      </span>
      <span className="ml-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-stone-950 px-3 text-[13px] font-medium text-white">
        <Icon name="add" size={14} />
        New
      </span>
    </div>
  );
}

export function ApplicationsScreen(p: ApplicationsScreenProps) {
  const current = p.views.find((v) => v.key === p.active) ?? p.views[0];
  const id = p.board.idPrefix;
  const tabs = (small: boolean) => (
    <div role="tablist" aria-label="Applications layouts" className={cn(VIEW_SWITCH.track, small ? 'p-0.5' : 'p-1')}>
      {p.views.map((v) => {
        const on = v.key === current.key;
        return (
          <button
            key={v.key}
            type="button"
            role="tab"
            id={`${id}-tab-${v.key}`}
            aria-selected={on}
            aria-controls={`${id}-panel`}
            tabIndex={on ? 0 : -1}
            onClick={p.onTab ? () => p.onTab?.(v.key) : undefined}
            onKeyDown={p.onTabKeyDown}
            className={cn(
              'relative inline-flex shrink-0 items-center rounded-full font-medium transition-colors duration-200',
              small ? 'h-8 px-3 text-[13px]' : 'h-10 px-2.5 text-[13px] sm:h-11 sm:px-5 sm:text-sm',
              on ? 'text-stone-950' : 'text-stone-600 hover:text-stone-900',
            )}
          >
            {/* Softer than a black pill (founder, 8 Dec 2026): a white chip on the grey track, sliding to the selected view (motion). */}
            {on && (
              <motion.span
                aria-hidden
                layoutId={`${id}-view-pill`}
                transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
                className={cn('absolute inset-0', VIEW_SWITCH.chip)}
              />
            )}
            <span className={cn('relative inline-flex items-center', small ? 'gap-1.5' : 'gap-1.5 sm:gap-2')}>
              <Icon name={v.icon} size={small ? 15 : 17} />
              {v.label}
            </span>
          </button>
        );
      })}
    </div>
  );
  const panel = (
    <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${current.key}`} className={cn('site-fade-in h-[440px] p-3 sm:h-[465px]', p.tabsAbove && 'lg:h-auto lg:min-h-0 lg:flex-1')} key={current.key}>
      {current.key === 'board' && <BoardView {...p.board} compact />}
      {current.key === 'table' && <TableView apps={p.board.apps} sort={p.sort} onSort={p.onSort} />}
      {current.key === 'timeline' && <TimelineView apps={p.board.apps} pick={p.pick} onPick={p.onPick} />}
      {current.key === 'map' && <MapView apps={p.board.apps} place={p.place} onPlace={p.onPlace} />}
    </div>
  );
  const live = (
    <p aria-live="polite" className="sr-only">
      {p.message}
    </p>
  );
  if (p.bare && p.tabsAbove)
    return (
      <div className="min-w-0">
        <div className="-mx-4 flex justify-center-safe overflow-x-auto px-4 sm:mx-0 sm:px-0">{tabs(false)}</div>
        {/* A true 16:9 window on wide screens, fading out at the bottom (founder, 8 Dec 2026). */}
        <div className="mt-10 flex min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-[0_24px_60px_rgb(44_13_41/0.07)] sm:mt-12 lg:aspect-video lg:[mask-image:var(--window-fade)]">
          {/* A still screen (founder, 8 Dec 2026): no scroll, drag or click inside; only the view switch above works. */}
          <div inert className="pointer-events-none flex min-h-0 flex-1 flex-col select-none">
            <PageHeader title="Applications" count={String(p.board.apps.length)}>
              <HubTools />
            </PageHeader>
            {panel}
          </div>
        </div>
        {live}
      </div>
    );
  if (p.bare)
    return (
      <div className="min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white text-left">
        <PageHeader title="Applications" count={String(p.board.apps.length)}>
          <div className="-mr-2 ml-auto max-w-full overflow-x-auto">{tabs(true)}</div>
        </PageHeader>
        <div inert className="pointer-events-none contents select-none">{panel}</div>
        {live}
      </div>
    );
  return (
    <figure className="min-w-0">
      <div className="-mx-4 flex justify-center-safe overflow-x-auto px-4 sm:mx-0 sm:px-0">{tabs(false)}</div>

      <AppWindow active="applications" className="mt-8 sm:mt-10">
        {/* A still screen (founder, 8 Dec 2026): only the view switch above works. */}
        <div inert className="pointer-events-none contents select-none">
          <PageHeader title="Applications" count={String(p.board.apps.length)}>
            <HubTools />
          </PageHeader>
          {panel}
        </div>
      </AppWindow>
      <figcaption className="mt-3 text-[13px] leading-snug text-stone-600">
        {p.figure !== undefined ? `${p.figureLabel} ${p.figure} - ` : ''}
        {current.label}. {current.caption}
      </figcaption>
      {live}
    </figure>
  );
}
