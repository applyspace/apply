import { DemoDay } from './DemoDay';
import type { DemoApplication } from './data';
import { PLACE_SHORT, RANGE, TODAY, WEEKS, ago, day, percent } from './data';
import { CompanyMark, Icon, StatusBadge, type DemoIconName } from './parts';
import { cn } from '@/site/lib/cn';

// ── Table ──────────────────────────────────────────────────────────────────

export type SortKey = 'company' | 'status' | 'applied';
export type Sort = { key: SortKey; dir: 'asc' | 'desc' };

const STATUS_ORDER = ['waiting', 'interviewing', 'accepted', 'rejected', 'ghosted'];

export function sortApps(apps: DemoApplication[], sort: Sort): DemoApplication[] {
  const sign = sort.dir === 'asc' ? 1 : -1;
  return [...apps].sort((a, b) => {
    if (sort.key === 'company') return sign * a.company.name.localeCompare(b.company.name);
    if (sort.key === 'status') return sign * (STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)) || a.company.name.localeCompare(b.company.name);
    return sign * a.applied.localeCompare(b.applied);
  });
}

/** Table layout (components/applications/TableLayout.tsx): sortable headers, sticky company column. */
export function TableView({ apps, sort, onSort }: { apps: DemoApplication[]; sort: Sort; onSort?: (key: SortKey) => void }) {
  const rows = sortApps(apps, sort);
  const head = (key: SortKey, label: string, className?: string) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined} className={cn('px-3 py-2.5 font-medium sm:px-4', className)}>
      <button type="button" onClick={onSort ? () => onSort(key) : undefined} className="inline-flex min-h-7 items-center gap-1 rounded-md hover:text-stone-950">
        {label}
        <Icon name={sort.key !== key ? 'sort' : sort.dir === 'asc' ? 'up' : 'down'} size={12} className={sort.key === key ? 'text-stone-950' : 'opacity-50'} />
      </button>
    </th>
  );
  return (
    <div className="site-scroll-quiet h-full overflow-auto rounded-2xl border border-stone-200">
      <table className="w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-white">
          <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
            {/* Room for the company name (founder, 8 Dec 2026): the column keeps about a quarter of the table. */}
            {head('company', 'Company', 'w-[40%] sm:w-[26%] lg:w-[18%]')}
            <th scope="col" className="hidden px-4 py-2.5 font-medium lg:table-cell">
              Role
            </th>
            {head('status', 'Status')}
            {head('applied', 'Applied', 'hidden sm:table-cell')}
            <th scope="col" className="hidden px-4 py-2.5 font-medium md:table-cell">
              Place
            </th>
            <th scope="col" className="hidden px-4 py-2.5 font-medium xl:table-cell">
              Next step
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id} className="border-b border-stone-200 last:border-b-0 hover:bg-stone-50">
              <td className="max-w-0 px-3 py-2 sm:px-4">
                <span className="flex min-w-0 items-center gap-2.5">
                  <CompanyMark company={a.company} className="size-8" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-stone-950">{a.company.name}</span>
                    <span className="block truncate text-xs text-stone-500 lg:hidden">{a.title}</span>
                  </span>
                </span>
              </td>
              <td className="hidden max-w-56 truncate px-4 py-2 text-stone-950 lg:table-cell">{a.title}</td>
              <td className="px-3 py-2 sm:px-4">
                <StatusBadge status={a.status} />
              </td>
              <td className="hidden px-4 py-2 whitespace-nowrap text-stone-600 sm:table-cell" title={ago(a.applied)}>
                <DemoDay iso={a.applied} />
              </td>
              <td className="hidden px-4 py-2 whitespace-nowrap text-stone-600 md:table-cell">{PLACE_SHORT[a.place]}</td>
              <td className="hidden px-4 py-2 whitespace-nowrap text-stone-600 xl:table-cell">
                {a.interview && a.status === 'interviewing' ? (
                  <>
                    Interview <DemoDay iso={a.interview} />
                  </>
                ) : a.offer && a.status === 'accepted' ? (
                  <>
                    Reply by <DemoDay iso={a.offer.replyBy} />
                  </>
                ) : (
                  '-'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Timeline ───────────────────────────────────────────────────────────────

type EventType = 'applied' | 'reply' | 'interview' | 'offer';
// Soft pairs, a light tint behind a 600 icon (founder, 8 Dec 2026: softer, no white); the offer in the emerald of its card.
const MARKER: Record<EventType, string> = {
  applied: 'bg-stone-100 text-stone-600',
  reply: 'bg-brand-100 text-brand-600',
  interview: 'bg-blue-100 text-blue-600',
  offer: 'bg-emerald-100 text-emerald-600',
};
/** Each event is an icon in its colour (founder, 8 Dec 2026: icons instead of dots, no legend). */
const MARKER_ICON: Record<EventType, DemoIconName> = { applied: 'sent', reply: 'mail', interview: 'calendar', offer: 'tick' };
const EVENT_LABEL: Record<EventType, string> = { applied: 'Applied', reply: 'Reply', interview: 'Interview', offer: 'Offer received' };

function eventsOf(a: DemoApplication): { type: EventType; at: string }[] {
  const list: { type: EventType; at: string }[] = [{ type: 'applied', at: a.applied }];
  if (a.replied) list.push({ type: 'reply', at: a.replied });
  if (a.interview && a.status === 'interviewing') list.push({ type: 'interview', at: a.interview });
  if (a.offer && a.status === 'accepted') list.push({ type: 'offer', at: a.offer.received });
  return list;
}

export type TimelinePick = { id: string; type: EventType } | null;

/** Timeline layout (components/applications/TimelineLayout.tsx): one row per application, weeks, a line for today. */
export function TimelineView({ apps, pick, onPick }: { apps: DemoApplication[]; pick: TimelinePick; onPick?: (p: TimelinePick) => void }) {
  const rows = [...apps].sort((a, b) => a.applied.localeCompare(b.applied));

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="hidden min-h-0 flex-1 overflow-hidden rounded-2xl border border-stone-200 md:flex md:flex-col">
        <div className="flex border-b border-stone-200">
          <div className="w-48 shrink-0 px-4 py-2 text-xs text-stone-500 lg:w-56"><DemoDay iso={RANGE.from} /> - <DemoDay iso={RANGE.to} /></div>
          <div className="relative h-8 flex-1">
            {WEEKS.map((w) => (
              <span key={w} className="absolute top-1/2 -translate-y-1/2 pl-1.5 text-[11px] text-stone-500" style={{ left: `${percent(w)}%` }}>
                <DemoDay iso={w} />
              </span>
            ))}
          </div>
        </div>
        <div className="site-scroll-quiet relative min-h-0 flex-1 overflow-y-auto">
          {rows.map((a) => {
            const events = eventsOf(a);
            const first = events[0];
            const last = events[events.length - 1];
            return (
              <div key={a.id} className="flex border-b border-stone-200 last:border-b-0">
                <div className="flex w-48 shrink-0 items-center gap-2.5 px-4 py-2 lg:w-56">
                  <CompanyMark company={a.company} className="size-7 text-xs" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-stone-950">{a.company.name}</span>
                    <span className="block truncate text-xs text-stone-500">{a.title}</span>
                  </span>
                </div>
                <div className="relative flex-1">
                  {WEEKS.map((w) => (
                    <span key={w} aria-hidden className="absolute inset-y-0 w-px bg-stone-100" style={{ left: `${percent(w)}%` }} />
                  ))}
                  {first !== last && (
                    <span aria-hidden className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-stone-200" style={{ left: `${percent(first.at)}%`, width: `${percent(last.at) - percent(first.at)}%` }} />
                  )}
                  {events.map((e) => {
                    const on = pick?.id === a.id && pick.type === e.type;
                    return (
                      <button
                        key={e.type}
                        type="button"
                        aria-label={`${a.company.name}, ${EVENT_LABEL[e.type]}, ${day(e.at)}`}
                        aria-pressed={on}
                        onClick={onPick ? () => onPick(on ? null : { id: a.id, type: e.type }) : undefined}
                        className={cn('absolute top-1/2 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform hover:scale-110 [&>svg]:block', MARKER[e.type], on && 'scale-110 ring-2 ring-stone-950')}
                        style={{ left: `${percent(e.at)}%` }}
                      >
                        <Icon name={MARKER_ICON[e.type]} size={14} />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 left-48 lg:left-56">
            <span className="absolute inset-y-0 w-px bg-stone-950/60" style={{ left: `${percent(TODAY)}%` }} />
          </div>
        </div>
      </div>

      {/* Phones: dated events, newest first. */}
      <ul className="site-scroll-quiet flex min-h-0 flex-1 list-none flex-col gap-1.5 overflow-y-auto md:hidden">
        {rows
          .flatMap((a) => eventsOf(a).map((e) => ({ a, e })))
          .sort((x, y) => y.e.at.localeCompare(x.e.at))
          .map(({ a, e }) => (
            <li key={`${a.id}-${e.type}`} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-3 py-2">
              <span aria-hidden className={cn('flex size-6 shrink-0 items-center justify-center rounded-full [&>svg]:block', MARKER[e.type])}>
                <Icon name={MARKER_ICON[e.type]} size={14} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-stone-950">{a.company.name}</span>
                <span className="block truncate text-xs text-stone-500">{EVENT_LABEL[e.type]}</span>
              </span>
              <span className="shrink-0 text-xs text-stone-500"><DemoDay iso={e.at} /></span>
            </li>
          ))}
      </ul>

    </div>
  );
}

// ── Map ────────────────────────────────────────────────────────────────────
