import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  FilterHorizontalIcon,
  Bookmark02Icon,
  Calendar03Icon,
  Clock01Icon,
  FileCheckIcon,
  FileUploadIcon,
  Home01Icon,
  InboxIcon,
  JobSearchIcon,
  KanbanIcon,
  Location06Icon,
  MapsLocation01Icon,
  Mic01Icon,
  MoreHorizontalIcon,
  Pdf01Icon,
  PencilEdit02Icon,
  RefreshIcon,
  Search01Icon,
  Tick02Icon,
  Delete02Icon,
  Mail01Icon,
  MessageMultiple02Icon,
  SentIcon,
  SidebarLeftIcon,
  UserIcon,
} from '@hugeicons/core-free-icons';
import type { Company, DemoStatus, FileApp } from './data';
import { APPLICATIONS, OFFERS, STATUS_LABEL, STATUS_SHORT, STATUS_TONE } from './data';
import { brandAssetUrl, brandIconUrl, brandSymbolUrl } from '@/lib/brandfetch';
import { cn } from '@/site/lib/cn';
import { STATUS_ICON, STATUS_TONE as APP_STATUS_TONE } from '@/components/applications/statusTone';

const stroke = { stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: '1.5' } as const;

/** A table: a frame, a header row and a first column (founder, 7 Dec 2026: Hugeicons' "table" is a piece of furniture). */
const TableGridIcon: IconSvgElement = [
  ['rect', { x: '3', y: '4', width: '18', height: '16', rx: '3', ...stroke, key: '0' }],
  ['path', { d: 'M3 9.5H21M3 14.75H21M9 9.5V20', ...stroke, key: '1' }],
];

/** A timeline: three staggered bars, one under the other (founder, 7 Dec 2026). */
const TimelineBarsIcon: IconSvgElement = [
  ['path', { d: 'M4 6.5H13M8 12H18M11 17.5H20', ...stroke, strokeWidth: '2.5', key: '0' }],
];

const ICONS = {
  add: Add01Icon,
  filter: FilterHorizontalIcon,
  down: ArrowDown01Icon,
  left: ArrowLeft01Icon,
  right: ArrowRight01Icon,
  up: ArrowUp01Icon,
  sort: ArrowUpDownIcon,
  bookmark: Bookmark02Icon,
  calendar: Calendar03Icon,
  timeline: TimelineBarsIcon,
  clock: Clock01Icon,
  upload: FileUploadIcon,
  applications: FileCheckIcon,
  chat: MessageMultiple02Icon,
  home: Home01Icon,
  inbox: InboxIcon,
  offers: JobSearchIcon,
  board: KanbanIcon,
  pin: Location06Icon,
  map: MapsLocation01Icon,
  interview: Mic01Icon,
  more: MoreHorizontalIcon,
  compose: PencilEdit02Icon,
  pdf: Pdf01Icon,
  again: RefreshIcon,
  search: Search01Icon,
  table: TableGridIcon,
  tick: Tick02Icon,
  trash: Delete02Icon,
  profile: UserIcon,
  mail: Mail01Icon,
  sent: SentIcon,
  sidebar: SidebarLeftIcon,
} satisfies Record<string, IconSvgElement>;

export type DemoIconName = keyof typeof ICONS;

/** Hugeicons, like the product. Decorative: the controls carry their own labels. */
export function Icon({ name, size = 14, strokeWidth = 1.8, className }: { name: DemoIconName; size?: number; strokeWidth?: number; className?: string }) {
  return <HugeiconsIcon icon={ICONS[name]} size={size} strokeWidth={strokeWidth} className={cn('shrink-0', className)} aria-hidden />;
}

/**
 * The app a prep file lives in (founder, 8 Dec 2026), with its logo from Brandfetch: Notion's symbol, and Google Docs
 * and Google Slides from Google's own assets (checked in a browser, 8 Dec 2026). A PDF is a format, not an app: it
 * keeps a plain file icon.
 */
const FILE_APPS: Record<FileApp, { label: string; logo?: string; icon?: IconSvgElement }> = {
  notion: { label: 'Notion', logo: brandSymbolUrl('notion.so') },
  docs: { label: 'Google Docs', logo: brandAssetUrl('id6O2oGzv-', 'id9yxSb4R3') },
  slides: { label: 'Google Slides', logo: brandAssetUrl('id6O2oGzv-', 'idY7x55JLN') },
  pdf: { label: 'PDF', icon: Pdf01Icon },
};

/** A prep file's app icon, with the app's name for screen readers ("Notion: Design case notes"). */
export function FileMark({ app }: { app: FileApp }) {
  const a = FILE_APPS[app];
  return (
    <>
      {a.logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- tiny decorative logo from Brandfetch's CDN
        <img src={a.logo} alt="" aria-hidden loading="lazy" decoding="async" className="size-4 shrink-0 object-contain" />
      ) : (
        a.icon && <HugeiconsIcon icon={a.icon} size={15} strokeWidth={1.8} className="shrink-0 text-stone-500" aria-hidden />
      )}
      <span className="sr-only">{a.label}: </span>
    </>
  );
}

/** Company mark: the company's Brandfetch icon when it has one, else an initial on a tint. */
export function CompanyMark({ company, className, eager }: { company: Company; className?: string; eager?: boolean }) {
  if (company.domain)
    return (
      <span aria-hidden className={cn('flex size-9 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-stone-900/[0.07]', className)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative logo from Brandfetch's CDN */}
        <img src={company.symbol ? brandSymbolUrl(company.domain) : brandIconUrl(company.domain)} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" className={company.symbol ? 'size-full object-contain p-[18%]' : 'size-full object-cover'} />
      </span>
    );
  return (
    <span aria-hidden className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold', company.tint, className)}>
      {company.name[0]}
    </span>
  );
}

/** The status picto of the product (a bin for rejected), in its colour. */
export function StatusIcon({ status, size = 14, className }: { status: DemoStatus; size?: number; className?: string }) {
  return <HugeiconsIcon icon={STATUS_ICON[status]} size={size} strokeWidth={1.8} aria-hidden className={cn('shrink-0', APP_STATUS_TONE[status].icon, className)} />;
}

export function StatusBadge({ status, className }: { status: DemoStatus; className?: string }) {
  return (
    <span className={cn('inline-flex h-6 items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap', STATUS_TONE[status].badge, className)}>
      <StatusIcon status={status} size={12} className="text-current opacity-80" />
      <span className="sm:hidden">{STATUS_SHORT[status]}</span>
      <span className="hidden sm:inline">{STATUS_LABEL[status]}</span>
    </span>
  );
}

/** The look of the Applications view switch, shared by the live switch (ApplicationsScreen) and the still one (hero). */
export const VIEW_SWITCH = {
  track: 'inline-flex shrink-0 gap-1 rounded-full bg-stone-100/80 ring-1 ring-stone-900/[0.04]',
  chip: 'rounded-full bg-white shadow-[0_1px_3px_rgb(28_25_23/0.1)] ring-1 ring-stone-900/[0.06]',
};

/**
 * The view switch as a still picture (the hero, founder, 8 Dec 2026): the same pills as the live switch, small, one
 * selected, nothing to click. Icons only on phones.
 */
export function ViewPills({ views, active, className }: { views: { key: string; label: string; icon: DemoIconName }[]; active: string; className?: string }) {
  return (
    <span className={cn(VIEW_SWITCH.track, 'p-0.5', className)}>
      {views.map((v) => (
        <span
          key={v.key}
          className={cn('inline-flex h-8 shrink-0 items-center gap-1.5 px-2 text-[13px] font-medium sm:px-3', v.key === active ? cn(VIEW_SWITCH.chip, 'text-stone-950') : 'rounded-full text-stone-600')}
        >
          <Icon name={v.icon} size={15} />
          <span className="max-sm:sr-only">{v.label}</span>
        </span>
      ))}
    </span>
  );
}

const OPEN_APPLICATIONS = APPLICATIONS.filter((a) => a.status !== 'accepted' && a.status !== 'rejected').length;
const INTERVIEWS = APPLICATIONS.filter((a) => a.status === 'interviewing' && a.interview).length;

/** The app's Applications toolbar, right side: filter and search icons, then New (still, not clickable). */
export function HubTools({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('ml-auto flex items-center gap-1 text-stone-500', className)}>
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

/** A quiet square for one sidebar icon (toggle, inbox, compose), the size of a nav row. */
function SideIcon({ name }: { name: DemoIconName }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg text-stone-500">
      <Icon name={name} size={17} />
    </span>
  );
}

/**
 * The product window: a quiet sidebar (large screens) and the page area. Server-rendered around the live demos.
 * Sidebar (founder, 8 Dec 2026, on their reference): the sidebar toggle on the left of the top row, the inbox and a
 * compose icon on its right, the "Search or ask" field under them, then the pages. The icons-only rail stacks the same:
 * toggle, inbox, compose and search at the top, then the pages. Nothing at the bottom: the windows' bottom fade always
 * covers it, so the account and help were taken out (founder, 8 Dec 2026).
 */
export function AppWindow({
  active,
  rail = false,
  children,
  className,
}: {
  active: 'offers' | 'applications' | 'interviews' | 'profile';
  /** Icons-only sidebar, for demos in a half-width column. */
  rail?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  // Same pages, icons and counts as the app's sidebar (components/layout/Sidebar.tsx).
  const items: { key: typeof active | 'home'; label: string; icon: DemoIconName; count?: number }[] = [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'offers', label: 'Offers', icon: 'offers' },
    { key: 'applications', label: 'Applications', icon: 'applications', count: OPEN_APPLICATIONS },
    { key: 'interviews', label: 'Interviews', icon: 'chat', count: INTERVIEWS },
    { key: 'profile', label: 'Profile', icon: 'profile' },
  ];
  return (
    <div className={cn('flex overflow-hidden rounded-2xl border border-stone-200 bg-white text-left', className)}>
      <div aria-hidden className={cn('hidden shrink-0 flex-col border-r border-stone-200 bg-stone-50 lg:flex', rail ? 'w-14 items-center px-2 py-3' : 'w-52 p-3')}>
        <div className={cn('flex', rail ? 'flex-col items-center gap-0.5' : 'items-center justify-between')}>
          <SideIcon name="sidebar" />
          <span className={cn('flex', rail ? 'flex-col items-center gap-0.5' : 'items-center')}>
            <SideIcon name="inbox" />
            <SideIcon name="compose" />
          </span>
          {rail && <SideIcon name="search" />}
        </div>
        {!rail && (
          <div className="mt-2 flex h-8 items-center gap-2 rounded-lg bg-white px-2 text-[13px] text-stone-500 ring-1 ring-stone-200">
            <Icon name="search" size={15} />
            <span className="min-w-0 flex-1 truncate">Search or ask</span>
            <span className="rounded-md bg-stone-100 px-1.5 text-[11px] leading-[18px] font-medium text-stone-500">⌘K</span>
          </div>
        )}
        <ul className="mt-4 flex list-none flex-col gap-0.5">
          {items.map((it) => (
            <li key={it.key}>
              <span
                className={cn(
                  'flex h-8 items-center gap-2.5 rounded-lg px-2 text-sm',
                  it.key === active ? 'bg-stone-200 font-medium text-stone-950' : 'text-stone-600',
                )}
              >
                <Icon name={it.icon} size={16} />
                {!rail && <span className="min-w-0 flex-1 truncate">{it.label}</span>}
                {!rail && it.count !== undefined && <span className="text-xs tabular-nums text-stone-500">{it.count}</span>}
              </span>
              {/* Search profiles sit under Offers, as in the app. */}
              {!rail && it.key === 'offers' && (
                <div className="mt-0.5 ml-4 border-l border-stone-200 pl-2.5">
                  <p className="flex h-7 items-center text-xs font-medium text-stone-500">
                    <span className="flex-1">Search profiles</span>
                    <Icon name="add" size={13} />
                  </p>
                  <p className="flex h-7 items-center gap-2 text-[13px] text-stone-600">
                    <span className="min-w-0 flex-1 truncate">Product Designer, SF</span>
                    <span className="text-xs tabular-nums text-stone-500">{OFFERS.length}</span>
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Small header of a product page inside a demo. */
export function PageHeader({ title, count, children }: { title: string; count?: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 border-b border-stone-200 px-4 py-2.5 sm:px-5">
      <p className="text-[15px] font-semibold tracking-tight text-stone-950">
        {title}
        {count && <span className="ml-2 text-sm font-normal tabular-nums text-stone-500">{count}</span>}
      </p>
      {children}
    </div>
  );
}
