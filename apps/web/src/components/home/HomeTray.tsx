'use client';

import Link from 'next/link';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  AlarmClockIcon,
  ArrowRight01Icon,
  Calendar03Icon,
  Clock01Icon,
  FileCheckIcon,
  HourglassIcon,
  JobSearchIcon,
  Location06Icon,
} from '@hugeicons/core-free-icons';
import { CompanyLogo } from '@/components/applications/CompanyLogo';
import { StatusIcon } from '@/components/applications/StatusIcon';
import { useLocale } from '@/components/providers/Providers';
import { BIN_STATUSES, HUB_STATUSES } from '@/lib/applicationsHub';
import { hubStrings } from '@/lib/applicationsI18n';
import type { HomeDashboard } from '@/lib/homeDashboard';
import type { HomeQuestion } from '@/lib/homeQuestions';
import { cn } from '@/lib/utils';

export const TRAY_ICON: Record<Exclude<HomeQuestion, 'status'>, { icon: IconSvgElement; className: string }> = {
  interviews: { icon: Calendar03Icon, className: 'text-blue-600' },
  followUps: { icon: AlarmClockIcon, className: 'text-amber-600' },
  offers: { icon: JobSearchIcon, className: 'text-stone-500' },
};

const fill = (template: string, n: number) => template.replace('{n}', String(n));

/** Same surfaces as the Applications board: white cards on a light grey tray. */
const CARD = 'rounded-xl bg-card text-card-foreground ring-1 ring-stone-900/[0.07]';
const CHIP = 'inline-flex h-6 min-w-0 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium whitespace-nowrap';

/**
 * One group of the user's data, as a board column: interviews, follow-ups or new offers. `wide` lays the
 * cards out in two columns, for an answer that shows a single tray.
 */
export function HomeTray({
  kind,
  data,
  limit,
  wide = false,
}: {
  kind: HomeQuestion;
  data: HomeDashboard;
  limit?: number;
  wide?: boolean;
}) {
  const { t: dict, locale } = useLocale();
  const t = dict.home;
  if (kind === 'status') return <StatusTray data={data} />;

  const time = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  const day = (n: number) =>
    n === 0 ? t.interviews.today : n === 1 ? t.interviews.tomorrow : fill(t.interviews.inDays, n);

  const { title, href, count, empty, cards } = {
    interviews: {
      title: t.interviews.title,
      href: '/interviews',
      count: data.totals.upcomingInterviews,
      empty: t.interviews.empty,
      cards: data.interviews.map((i) => (
        <JobTile
          key={i.id}
          href={`/interviews/${i.slug}`}
          title={i.jobTitle}
          company={i.companyName}
          domain={i.companyDomain}
          aside={t.stages[i.stage] ?? i.stage}
        >
          <span className={cn(CHIP, 'bg-blue-50 text-blue-700')} suppressHydrationWarning>
            <HugeiconsIcon icon={Calendar03Icon} size={12} className="shrink-0" />
            {day(i.inDays)}
            {i.scheduledAt.includes('T') && `, ${time.format(new Date(i.scheduledAt))}`}
          </span>
        </JobTile>
      )),
    },
    followUps: {
      title: t.followUps.title,
      href: '/applications',
      count: data.followUpCount,
      empty: t.followUps.empty,
      cards: data.followUps.map((f) => {
        const deadline = f.reason === 'deadline';
        const label = !deadline
          ? fill(t.followUps.stale, f.days)
          : f.days === 0
            ? t.followUps.deadlineToday
            : f.days === 1
              ? t.followUps.deadlineTomorrow
              : fill(t.followUps.deadline, f.days);
        return (
          <JobTile key={f.id} href={`/applications/${f.slug}`} title={f.jobTitle} company={f.companyName} domain={f.companyDomain}>
            <span className={cn(CHIP, deadline ? 'bg-amber-50 text-amber-700' : 'bg-stone-100 text-stone-600')}>
              <HugeiconsIcon icon={deadline ? Clock01Icon : HourglassIcon} size={12} className="shrink-0" />
              {label}
            </span>
          </JobTile>
        );
      }),
    },
    offers: {
      title: t.offers.title,
      href: '/offers',
      count: data.totals.newOffers,
      empty: t.offers.empty,
      cards: data.offers.map((o) => (
        <JobTile
          key={o.id}
          href="/offers"
          title={o.title}
          company={o.companyName}
          domain={o.companyDomain}
          aside={o.ageDays === 0 ? t.offers.today : fill(t.offers.daysAgo, o.ageDays)}
        >
          <span className="flex h-6 min-w-0 items-center gap-1 text-[11.5px] text-muted-foreground">
            <HugeiconsIcon icon={Location06Icon} size={12} className="shrink-0" />
            <span className="truncate">{o.location}</span>
          </span>
        </JobTile>
      )),
    },
  }[kind];

  return (
    <Tray
      icon={<HugeiconsIcon icon={TRAY_ICON[kind].icon} size={14} strokeWidth={1.8} className={cn('shrink-0', TRAY_ICON[kind].className)} />}
      title={title}
      count={count}
      href={href}
      linkLabel={t.seeAll}
    >
      {cards.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 px-3 py-6 text-center text-xs text-muted-foreground">{empty}</p>
      ) : (
        <div className={cn('grid gap-2', wide && 'sm:grid-cols-2')}>{cards.slice(0, limit)}</div>
      )}
    </Tray>
  );
}

function Tray({
  icon,
  title,
  count,
  href,
  linkLabel,
  children,
}: {
  icon?: React.ReactNode;
  title: string;
  count: number;
  href: string;
  linkLabel: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={title} className="flex min-w-0 flex-col rounded-xl bg-stone-50 p-1.5 ring-1 ring-stone-900/[0.04]">
      <header className="flex items-center gap-2 px-2 pt-1 pb-2">
        {icon}
        <h2 className="truncate text-[13px] font-medium text-foreground">{title}</h2>
        <span className="rounded-md bg-background px-1.5 text-[11px] tabular-nums text-muted-foreground ring-1 ring-stone-900/[0.06]">
          {count}
        </span>
        <Link
          href={href}
          aria-label={`${linkLabel}: ${title}`}
          title={linkLabel}
          className="ml-auto inline-flex size-6 items-center justify-center rounded-full text-stone-500 outline-none transition-colors hover:bg-stone-200 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <HugeiconsIcon icon={ArrowRight01Icon} size={14} aria-hidden="true" />
        </Link>
      </header>
      <div className="p-0.5">{children}</div>
    </section>
  );
}

/** The board card, as a link: the role, the company, then one line with what matters now. */
function JobTile({
  href,
  title,
  company,
  domain,
  aside,
  children,
}: {
  href: string;
  title: string;
  company: string;
  domain: string | null;
  aside?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(CARD, 'flex min-w-0 flex-col gap-2.5 p-3 outline-none transition-colors hover:ring-stone-900/[0.16] focus-visible:ring-3 focus-visible:ring-ring/30')}
    >
      <span className="flex items-center gap-2.5">
        <CompanyLogo name={company} domain={domain} />
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-medium text-foreground">{title}</span>
          <span className="block truncate text-xs text-muted-foreground">{company}</span>
        </span>
      </span>
      <span className="flex items-center justify-between gap-2">
        {children}
        {aside && <span className="shrink-0 text-[11.5px] tabular-nums text-muted-foreground">{aside}</span>}
      </span>
    </Link>
  );
}

function StatusTray({ data }: { data: HomeDashboard }) {
  const { t: dict, locale } = useLocale();
  const hub = hubStrings[locale];
  // Rejected and withdrawn applications count together, as in the board's bin.
  const rows = [
    ...HUB_STATUSES.filter((s) => !BIN_STATUSES.includes(s)).map((s) => ({ status: s, label: hub.statuses[s], count: data.statusCounts[s] })),
    { status: 'rejected' as const, label: hub.bin, count: BIN_STATUSES.reduce((n, s) => n + data.statusCounts[s], 0) },
  ];
  return (
    <Tray
      icon={<HugeiconsIcon icon={FileCheckIcon} size={14} strokeWidth={1.8} className="shrink-0 text-stone-500" />}
      title={dict.nav.applications}
      count={data.totals.applications}
      href="/applications"
      linkLabel={dict.home.seeAll}
    >
      <ul className="grid gap-2 sm:grid-cols-2">
        {rows.map((r) => (
          <li key={r.status} className={cn(CARD, 'flex items-center gap-2 px-3 py-2.5')}>
            <StatusIcon status={r.status} />
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">{r.label}</span>
            <span className="text-[13px] font-medium tabular-nums text-muted-foreground">{r.count}</span>
          </li>
        ))}
      </ul>
    </Tray>
  );
}
