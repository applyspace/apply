'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Add01Icon,
  FileCheckIcon,
  Home01Icon,
  InboxIcon,
  JobSearchIcon,
  Menu01Icon,
  MessageMultiple02Icon,
  PencilEdit02Icon,
  Search01Icon,
  SidebarLeftIcon,
  UserIcon,
} from '@hugeicons/core-free-icons';
import { cn } from '@/lib/utils';
import { useLocale } from '@/components/providers/Providers';
import { useSettingsModal } from '@/components/settings/SettingsModalProvider';
import { ApplyLogo } from '@/components/brand/ApplyLogo';
import { UserMenu } from '@/components/layout/UserMenu';
import { UpdateCard } from '@/components/layout/UpdateCard';
import { NewSearchDialog } from '@/components/layout/NewSearchDialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { entrySlug } from '@/lib/slug';
import {
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  SIDEBAR_RESIZE_STEP,
  clampSidebarWidth,
  countActiveApplications,
  countUpcomingInterviews,
  formatNavCount,
  isNavActive,
} from '@/lib/sidebarNav';
import type {
  ApplicationWithRelations,
  InterviewWithRelations,
} from '@apply/core/applications';
import type { SearchWithCount } from '@apply/core/searches';
import type { AccountPlan } from '@apply/core/candidate-profile';

type Icon = typeof Home01Icon;

/** Shared look of every row: hover, focus ring and active state. */
const itemBase =
  'flex w-full items-center gap-2.5 rounded-lg text-sm outline-none transition-colors ' +
  'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground ' +
  'focus-visible:ring-2 focus-visible:ring-sidebar-ring ' +
  'aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground';

/** A quiet icon button the size of a nav row (sidebar toggle, new application). */
function SideIconButton({
  icon,
  label,
  onClick,
  href,
  shortcut,
  expanded,
}: {
  icon: Icon;
  label: string;
  onClick?: () => void;
  href?: string;
  shortcut?: string;
  expanded?: boolean;
}) {
  const className =
    'flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors ' +
    'hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring';
  const glyph = <HugeiconsIcon icon={icon} size={17} strokeWidth={1.8} />;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          href ? (
            <Link href={href} onClick={onClick} aria-label={label} className={className} />
          ) : (
            <button type="button" onClick={onClick} aria-label={label} aria-expanded={expanded} className={className} />
          )
        }
      >
        {glyph}
      </TooltipTrigger>
      <TooltipContent side="right">
        {label}
        {shortcut && <kbd className="ml-1 font-sans opacity-60">{shortcut}</kbd>}
      </TooltipContent>
    </Tooltip>
  );
}

/* ── Primitives ───────────────────────────────────────────────────── */

/** Wraps a row in a right-side tooltip when the sidebar is collapsed. */
function WithTooltip({
  collapsed,
  label,
  children,
}: {
  collapsed: boolean;
  label: string;
  children: React.ReactElement;
}) {
  if (!collapsed) return children;
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

function CountBadge({ value, label }: { value: string | null; label?: string }) {
  if (!value) return null;
  return (
    <span
      className="shrink-0 rounded-md bg-sidebar-accent px-1.5 text-[11px] leading-5 font-medium text-muted-foreground tabular-nums group-aria-[current=page]/item:bg-background/70"
      aria-label={label}
    >
      {value}
    </span>
  );
}

// Full class names, so Tailwind sees them.
const ROW_HOVER = {
  offers: 'group-hover/offers:opacity-100',
  applications: 'group-hover/applications:opacity-100',
  interviews: 'group-hover/interviews:opacity-100',
} as const;

/**
 * The row while its "+" shows: it keeps its hover look when the pointer is on the "+" (a sibling, not a child)
 * and leaves room for it, so a long label truncates instead of running under it.
 */
const ROW_HIGHLIGHT: Record<keyof typeof ROW_HOVER, string> = {
  offers: 'group-hover/offers:bg-sidebar-accent/60 group-hover/offers:pr-7 group-hover/offers:text-sidebar-accent-foreground',
  applications:
    'group-hover/applications:bg-sidebar-accent/60 group-hover/applications:pr-7 group-hover/applications:text-sidebar-accent-foreground',
  interviews:
    'group-hover/interviews:bg-sidebar-accent/60 group-hover/interviews:pr-7 group-hover/interviews:text-sidebar-accent-foreground',
};

/**
 * The "+" on the right of a sidebar row (new search profile, application or interview): shown while the row is hovered or the
 * "+" has keyboard focus, always on touch screens. The row's wrapper carries `group/<group>`.
 */
function RowAction({
  group,
  label,
  onClick,
  href,
}: {
  group: keyof typeof ROW_HOVER;
  label: string;
  onClick?: () => void;
  href?: string;
}) {
  const className = cn(
    // top-1, not a -50% translate: the button's pressed state sets its own translate.
    'absolute top-1 right-1 rounded-md text-muted-foreground opacity-0 transition-opacity focus-visible:opacity-100 pointer-coarse:opacity-100',
    ROW_HOVER[group],
  );
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          href ? (
            <Link href={href} onClick={onClick} aria-label={label} className={cn(buttonVariants({ variant: 'ghost', size: 'icon-xs' }), className)} />
          ) : (
            <Button variant="ghost" size="icon-xs" onClick={onClick} aria-label={label} className={className} />
          )
        }
      >
        <HugeiconsIcon icon={Add01Icon} size={14} />
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

/** A top-level row: a link when `href` is set, otherwise a button. */
function NavItem({
  icon,
  label,
  collapsed,
  href,
  active = false,
  onClick,
  count,
  countLabel,
  group,
}: {
  icon: Icon;
  label: string;
  collapsed: boolean;
  href?: string;
  active?: boolean;
  onClick?: () => void;
  count?: string | null;
  countLabel?: string;
  /** Set when the row has a "+" (RowAction). */
  group?: keyof typeof ROW_HOVER;
}) {
  const className = cn(
    itemBase,
    'group/item relative h-8',
    collapsed ? 'justify-center px-0' : 'px-2',
    group && !collapsed && ROW_HIGHLIGHT[group],
  );
  const content = (
    <>
      <HugeiconsIcon icon={icon} size={16} strokeWidth={1.8} className="shrink-0" />
      {collapsed ? (
        count && (
          <span
            aria-hidden
            className="absolute top-1.5 right-2 size-1.5 rounded-full bg-sidebar-primary"
          />
        )
      ) : (
        <>
          <span className="truncate">{label}</span>
          <CountBadge value={count ?? null} label={countLabel} />
        </>
      )}
    </>
  );

  const el = href ? (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? label : undefined}
      className={className}
    >
      {content}
    </Link>
  ) : (
    <button
      type="button"
      onClick={onClick}
      aria-label={collapsed ? label : undefined}
      className={className}
    >
      {content}
    </button>
  );

  return (
    <WithTooltip collapsed={collapsed} label={label}>
      {el}
    </WithTooltip>
  );
}

/* ── Content (shared by the desktop rail and the mobile sheet) ─────── */

interface SidebarDataProps {
  searches: SearchWithCount[];
  /** Every offer of the Offers page. */
  offersCount: number;
  applications: ApplicationWithRelations[];
  interviews: InterviewWithRelations[];
  firstName: string;
  lastName: string;
  /** Account plan, or null when nobody is signed in (demo, desktop). */
  plan: AccountPlan | null;
  /** Opens the search (Cmd/Ctrl+K). */
  onOpenSearch: () => void;
  /** Opens the inbox (product updates for now). */
  onOpenInbox: () => void;
}

function SidebarBody({
  collapsed,
  onNavigate,
  onNewSearch,
  onToggle,
  searches,
  offersCount,
  applications,
  interviews,
  firstName,
  lastName,
  plan,
  onOpenSearch,
  onOpenInbox,
}: SidebarDataProps & {
  collapsed: boolean;
  /** Called after any navigation, so the mobile sheet can close. */
  onNavigate?: () => void;
  onNewSearch: () => void;
  /** Collapses or expands the rail; absent in the mobile sheet. */
  onToggle?: () => void;
}) {
  const pathname = usePathname();
  const { t } = useLocale();
  const { section, openSettings } = useSettingsModal();

  const activeApps = countActiveApplications(applications);
  const upcoming = countUpcomingInterviews(interviews);
  const activeAppsCount = formatNavCount(activeApps);
  const upcomingCount = formatNavCount(upcoming);

  const openProfile = () => {
    onNavigate?.();
    openSettings('profile');
  };
  // Creating an application needs an account: hidden on the read-only demo (no plan).
  const canCreate = plan !== null;
  const toggleLabel = collapsed ? t.sidebar.expand : t.sidebar.collapse;

  return (
    <>
      {/* Top row: the sidebar toggle on the left, quick actions on the right. Stacked in the rail. */}
      <div
        className={cn(
          'flex shrink-0',
          collapsed ? 'flex-col items-center gap-0.5 px-2 pt-3' : 'items-center justify-between px-3 pt-3',
        )}
      >
        {onToggle ? (
          <SideIconButton
            icon={SidebarLeftIcon}
            label={toggleLabel}
            onClick={onToggle}
            shortcut="⌘B"
            expanded={!collapsed}
          />
        ) : (
          <Link
            href="/"
            onClick={onNavigate}
            aria-label={t.sidebar.home}
            className="flex h-8 items-center rounded-md px-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <ApplyLogo className="h-5 w-auto" />
          </Link>
        )}
        <span className={cn('flex', collapsed ? 'flex-col items-center gap-0.5' : 'items-center')}>
          <SideIconButton
            icon={InboxIcon}
            label={t.menu.whatsNew}
            onClick={() => {
              onNavigate?.();
              onOpenInbox();
            }}
          />
          {canCreate && (
            <SideIconButton
              icon={PencilEdit02Icon}
              label={t.home.newApplication}
              href="/applications?new=1"
              onClick={onNavigate}
            />
          )}
        </span>
        {collapsed && (
          <SideIconButton icon={Search01Icon} label={t.sidebar.search} onClick={onOpenSearch} shortcut="⌘K" />
        )}
      </div>

      {!collapsed && (
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onOpenSearch();
          }}
          className="mx-3 mt-2 flex h-8 shrink-0 items-center gap-2 rounded-lg bg-background px-2 text-left text-[13px] text-muted-foreground ring-1 ring-sidebar-border outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <HugeiconsIcon icon={Search01Icon} size={15} className="shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{t.sidebar.search}</span>
          <kbd className="rounded-md bg-muted px-1.5 font-sans text-[11px] leading-[18px] font-medium">⌘K</kbd>
        </button>
      )}

      <nav aria-label={t.sidebar.navLabel} className="mt-4 flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-2">
          <NavItem
            icon={Home01Icon}
            label={t.nav.home}
            href="/"
            active={isNavActive(pathname, '/')}
            collapsed={collapsed}
            onClick={onNavigate}
          />
          {/* Offers, with "New search profile" on the right of the row (RowAction). */}
          <div className="group/offers relative">
            <NavItem
              group="offers"
              icon={JobSearchIcon}
              label={t.nav.offers}
              href="/offers"
              active={isNavActive(pathname, '/offers', true)}
              collapsed={collapsed}
              onClick={onNavigate}
              count={formatNavCount(offersCount)}
              countLabel={t.sidebar.offersTotal.replace('{n}', String(offersCount))}
            />
            {!collapsed && <RowAction group="offers" label={t.sidebar.newSearch} onClick={onNewSearch} />}
          </div>

          {/* Search profiles, nested under Offers */}
          {!collapsed && (
            <div role="group" aria-label={t.sidebar.searchProfiles} className="mt-0.5 mb-1">
              <ul className="ml-[17px] flex flex-col gap-0.5 border-l border-sidebar-border pl-2">
                {searches.length === 0 ? (
                  <li className="px-2 py-1 text-xs text-muted-foreground/70">
                    {t.sidebar.noSearches}
                  </li>
                ) : (
                  searches.map((s) => {
                    const label = [s.searchTitle, s.location].filter(Boolean).join(', ');
                    const href = `/offers/${entrySlug([s.searchTitle, s.location ?? undefined], s.id)}`;
                    return (
                      <li key={s.id}>
                        <Link
                          href={href}
                          onClick={onNavigate}
                          aria-current={isNavActive(pathname, href, true) ? 'page' : undefined}
                          className={cn(itemBase, 'group/item h-7 px-2 text-[13px]')}
                        >
                          <span className="truncate">{label}</span>
                          <CountBadge value={formatNavCount(s.count)} />
                        </Link>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>
          )}

          <div className="group/applications relative">
            <NavItem
              group="applications"
              icon={FileCheckIcon}
              label={t.nav.applications}
              href="/applications"
              active={isNavActive(pathname, '/applications')}
              collapsed={collapsed}
              onClick={onNavigate}
              count={activeAppsCount}
              countLabel={t.sidebar.applicationsActive.replace('{n}', String(activeApps))}
            />
            {!collapsed && (
              <RowAction group="applications" label={t.home.newApplication} href="/applications?new=1" onClick={onNavigate} />
            )}
          </div>
          <div className="group/interviews relative">
            <NavItem
              group="interviews"
              icon={MessageMultiple02Icon}
              label={t.nav.interviews}
              href="/interviews"
              active={isNavActive(pathname, '/interviews')}
              collapsed={collapsed}
              onClick={onNavigate}
              count={upcomingCount}
              countLabel={t.sidebar.interviewsUpcoming.replace('{n}', String(upcoming))}
            />
            {!collapsed && (
              <RowAction group="interviews" label={t.sidebar.newInterview} href="/interviews?new=1" onClick={onNavigate} />
            )}
          </div>
          <NavItem
            icon={UserIcon}
            label={t.sidebar.profile}
            collapsed={collapsed}
            active={section === 'profile'}
            onClick={openProfile}
          />
        </div>
      </nav>

      <div className={cn('empty:hidden', collapsed ? 'flex justify-center px-2 pb-2' : 'px-3 pb-3')}>
        <UpdateCard collapsed={collapsed} />
      </div>
      <Separator className="bg-sidebar-border" />
      <div className={collapsed ? 'p-2' : 'p-3'}>
        <UserMenu
          collapsed={collapsed}
          firstName={firstName}
          lastName={lastName}
          plan={plan}
          onNavigate={onNavigate}
        />
      </div>
    </>
  );
}

/* ── Desktop rail ─────────────────────────────────────────────────── */

interface SidebarProps extends SidebarDataProps {
  collapsed: boolean;
  onToggle: () => void;
  width: number;
  onWidthChange: (width: number) => void;
}

export function Sidebar({ collapsed, onToggle, width, onWidthChange, ...data }: SidebarProps) {
  const { t } = useLocale();
  const [isDragging, setIsDragging] = useState(false);
  const [newSearchOpen, setNewSearchOpen] = useState(false);

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startWidth = width;
      setIsDragging(true);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      const onMouseMove = (ev: MouseEvent) =>
        onWidthChange(clampSidebarWidth(startWidth + (ev.clientX - startX)));
      const onMouseUp = () => {
        setIsDragging(false);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      };
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    },
    [width, onWidthChange],
  );

  function handleResizeKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowLeft') onWidthChange(clampSidebarWidth(width - SIDEBAR_RESIZE_STEP));
    else if (e.key === 'ArrowRight') onWidthChange(clampSidebarWidth(width + SIDEBAR_RESIZE_STEP));
    else return;
    e.preventDefault();
  }

  return (
    <aside
      style={{ width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : width }}
      data-collapsed={collapsed || undefined}
      className={cn(
        'relative hidden h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex',
        !isDragging && 'transition-[width] duration-200 ease-out motion-reduce:transition-none',
      )}
    >
      <SidebarBody
        {...data}
        collapsed={collapsed}
        onToggle={onToggle}
        onNewSearch={() => setNewSearchOpen(true)}
      />

      <NewSearchDialog
        open={newSearchOpen}
        onOpenChange={setNewSearchOpen}
        plan={data.plan}
        searchCount={data.searches.length}
      />

      {/* Resize handle: drag, or focus it and use the arrow keys */}
      {!collapsed && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={t.sidebar.resize}
          aria-valuenow={width}
          aria-valuemin={SIDEBAR_MIN_WIDTH}
          aria-valuemax={SIDEBAR_MAX_WIDTH}
          tabIndex={0}
          onMouseDown={handleResizeMouseDown}
          onKeyDown={handleResizeKeyDown}
          className={cn(
            'absolute top-0 -right-px h-full w-1 cursor-col-resize outline-none transition-colors',
            'hover:bg-sidebar-ring/40 focus-visible:bg-sidebar-ring',
            isDragging && 'bg-sidebar-ring/60',
          )}
        />
      )}
    </aside>
  );
}

/* ── Mobile: top bar + sheet ──────────────────────────────────────── */

export function MobileSidebar(data: SidebarDataProps) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [newSearchOpen, setNewSearchOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar/95 px-2 backdrop-blur md:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setOpen(true)}
          aria-label={t.sidebar.openMenu}
          aria-expanded={open}
          className="rounded-lg"
        >
          <HugeiconsIcon icon={Menu01Icon} size={20} />
        </Button>
        <Link
          href="/"
          aria-label={t.sidebar.home}
          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <ApplyLogo className="h-5 w-auto" />
        </Link>
      </header>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="w-[86vw] max-w-80 gap-0 bg-sidebar p-0 text-sidebar-foreground"
        >
          <SheetTitle className="sr-only">{t.sidebar.navLabel}</SheetTitle>
          <SidebarBody
            {...data}
            collapsed={false}
            onNavigate={() => setOpen(false)}
            onNewSearch={() => {
              setOpen(false);
              setNewSearchOpen(true);
            }}
          />
        </SheetContent>
      </Sheet>

      <NewSearchDialog
        open={newSearchOpen}
        onOpenChange={setNewSearchOpen}
        plan={data.plan}
        searchCount={data.searches.length}
      />
    </>
  );
}
