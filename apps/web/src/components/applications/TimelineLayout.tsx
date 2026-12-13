'use client';

import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { Calendar03Icon, Clock01Icon, Mail01Icon, SentIcon } from '@hugeicons/core-free-icons';
import type { HubApplication } from '@/lib/applicationsHub';
import { useHubT, type HubT } from '@/lib/applicationsI18n';
import {
  eventsOf,
  flatEvents,
  monthKey,
  percentIn,
  rangeOf,
  weekTicks,
  type TimelineEvent,
  type TimelineEventType,
} from '@/lib/applicationsTimeline';
import { cn } from '@/lib/utils';
import { CompanyLogo } from './CompanyLogo';
import { STATUS_TONE } from './statusTone';
import { formatDay } from './dates';

/** Each event is an icon on a light tint of its colour. */
const MARKER_TONE: Record<TimelineEventType, string> = {
  applied: 'bg-stone-100 text-stone-600',
  reply: 'bg-brand-100 text-brand-600',
  interview: 'bg-blue-100 text-blue-600',
  deadline: 'bg-amber-100 text-amber-700',
};
const MARKER_ICON: Record<TimelineEventType, IconSvgElement> = {
  applied: SentIcon,
  reply: Mail01Icon,
  interview: Calendar03Icon,
  deadline: Clock01Icon,
};

function Marker({ type, className }: { type: TimelineEventType; className?: string }) {
  return (
    <span aria-hidden className={cn('flex size-6 items-center justify-center rounded-full [&>svg]:block', MARKER_TONE[type], className)}>
      <HugeiconsIcon icon={MARKER_ICON[type]} size={14} strokeWidth={1.8} />
    </span>
  );
}

const label = (t: HubT, e: TimelineEvent) =>
  e.type === 'interview' && e.detail ? `${t.timeline.events.interview} - ${e.detail}` : t.timeline.events[e.type];

/** Applications on a time axis with their key dates. Desktop: one row per application. Mobile: a dated list. */
export function TimelineLayout({
  applications,
  now,
  onOpen,
}: {
  applications: HubApplication[];
  now: number;
  onOpen: (application: HubApplication) => void;
}) {
  const { t, locale } = useHubT();
  const rows = [...applications].sort((a, b) => a.appliedAt.localeCompare(b.appliedAt));
  const range = rangeOf(rows, now);
  const days = Math.ceil((range.end - range.start) / 86_400_000);
  const ticks = weekTicks(range);
  const dayName = (at: number) =>
    new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(at);
  const todayPercent = percentIn(range, now);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {/* Desktop: axis with one row per application. */}
      <div className="hidden min-h-0 flex-1 overflow-auto rounded-2xl border border-stone-200 md:block">
        <div className="w-full" style={{ minWidth: `${14 * 16 + days * 14}px` }}>
          <div className="sticky top-0 z-20 flex border-b border-stone-200 bg-background">
            <div className="sticky left-0 z-10 flex w-56 shrink-0 items-center bg-background px-4 text-xs text-muted-foreground">
              {dayName(range.start)} - {dayName(range.end)}
            </div>
            <div className="relative h-8 flex-1">
              {ticks.map((tick) => (
                <span
                  key={tick.at}
                  className="absolute top-1/2 -translate-y-1/2 pl-1.5 text-[11px] whitespace-nowrap text-muted-foreground"
                  style={{ left: `${tick.percent}%` }}
                >
                  {dayName(tick.at)}
                </span>
              ))}
            </div>
          </div>

          <div className="relative">
            {rows.map((a) => {
              const events = eventsOf(a);
              const first = events[0];
              const last = events[events.length - 1];
              return (
                <div key={a.id} className="flex border-b border-stone-200 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => onOpen(a)}
                    className="sticky left-0 z-10 flex w-56 shrink-0 items-center gap-2.5 bg-background px-4 py-2 text-left outline-none hover:bg-stone-50 focus-visible:ring-3 focus-visible:ring-ring/30"
                  >
                    <CompanyLogo name={a.companyName} domain={a.companyDomain} className="size-7 text-xs" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-foreground">{a.companyName}</span>
                      <span className="block truncate text-xs text-muted-foreground">{a.jobTitle}</span>
                    </span>
                  </button>
                  <div className="relative flex-1">
                    {ticks.map((tick) => (
                      <span key={tick.at} className="absolute inset-y-0 w-px bg-stone-100" style={{ left: `${tick.percent}%` }} />
                    ))}
                    {first && last && first !== last && (
                      <span
                        className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-stone-200"
                        style={{
                          left: `${percentIn(range, first.at)}%`,
                          width: `${percentIn(range, last.at) - percentIn(range, first.at)}%`,
                        }}
                      />
                    )}
                    {events.map((e, i) => (
                      <button
                        key={`${e.type}-${i}`}
                        type="button"
                        onClick={() => onOpen(a)}
                        title={`${label(t, e)}: ${formatDay(e.at, locale)}`}
                        aria-label={`${a.companyName}, ${label(t, e)}, ${formatDay(e.at, locale)}`}
                        className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring"
                        style={{ left: `${percentIn(range, e.at)}%` }}
                      >
                        <Marker type={e.type} />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <div className="pointer-events-none absolute inset-y-0 left-56 right-0">
              <span
                className="absolute inset-y-0 w-px bg-stone-950/60"
                style={{ left: `${todayPercent}%` }}
                title={t.timeline.today}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: dated events grouped by month. */}
      <MobileList applications={rows} onOpen={onOpen} />
    </div>
  );
}

function MobileList({
  applications,
  onOpen,
}: {
  applications: HubApplication[];
  onOpen: (application: HubApplication) => void;
}) {
  const { t, locale } = useHubT();
  const events = flatEvents(applications);
  const groups = new Map<string, typeof events>();
  for (const e of events) {
    const key = monthKey(e.at);
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }
  const monthName = (key: string) =>
    new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      Date.parse(`${key}-01T00:00:00Z`),
    );

  return (
    <div className="flex flex-col gap-5 md:hidden">
      {[...groups.entries()].map(([key, items]) => (
        <section key={key} aria-label={monthName(key)} className="flex flex-col gap-2">
          <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{monthName(key)}</h2>
          <ul className="flex flex-col gap-1.5">
            {items.map((e, i) => (
              <li key={`${e.application.id}-${e.type}-${i}`}>
                <button
                  type="button"
                  onClick={() => onOpen(e.application)}
                  className="flex w-full items-center gap-3 rounded-xl border border-stone-200 bg-card px-3 py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
                >
                  <Marker type={e.type} className="shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">{e.application.companyName}</span>
                    <span className="block truncate text-xs text-muted-foreground">{label(t, e)}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDay(e.at, locale)}</span>
                  <span className={cn('size-2 shrink-0 rounded-full', STATUS_TONE[e.application.status].dot)} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
