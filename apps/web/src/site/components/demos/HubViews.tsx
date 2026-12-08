import type { DemoApplication, PlaceKey } from './data';
import { PLACES, PLACE_SHORT, RANGE, TODAY, WEEKS, ago, day, percent } from './data';
import { BAY_HIGHWAYS, BAY_LABELS, BAY_LAND, BAY_MAP, BAY_ROADS, project } from './bayMap';
import { CompanyMark, Icon, StatusBadge } from './parts';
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
            {head('company', 'Company')}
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
                {day(a.applied)}
              </td>
              <td className="hidden px-4 py-2 whitespace-nowrap text-stone-600 md:table-cell">{PLACE_SHORT[a.place]}</td>
              <td className="hidden px-4 py-2 whitespace-nowrap text-stone-600 xl:table-cell">
                {a.interview && a.status === 'interviewing' ? `Interview ${day(a.interview)}` : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Timeline ───────────────────────────────────────────────────────────────

type EventType = 'applied' | 'reply' | 'interview';
const MARKER: Record<EventType, string> = { applied: 'bg-stone-400', reply: 'bg-brand-500', interview: 'bg-blue-500' };
const EVENT_LABEL: Record<EventType, string> = { applied: 'Applied', reply: 'Reply', interview: 'Interview' };

function eventsOf(a: DemoApplication): { type: EventType; at: string }[] {
  const list: { type: EventType; at: string }[] = [{ type: 'applied', at: a.applied }];
  if (a.replied) list.push({ type: 'reply', at: a.replied });
  if (a.interview && a.status === 'interviewing') list.push({ type: 'interview', at: a.interview });
  return list;
}

export type TimelinePick = { id: string; type: EventType } | null;

/** Timeline layout (components/applications/TimelineLayout.tsx): one row per application, weeks, a line for today. */
export function TimelineView({ apps, pick, onPick }: { apps: DemoApplication[]; pick: TimelinePick; onPick?: (p: TimelinePick) => void }) {
  const rows = [...apps].sort((a, b) => a.applied.localeCompare(b.applied));
  const picked = pick ? apps.find((a) => a.id === pick.id) : undefined;
  const pickedEvent = picked && pick ? eventsOf(picked).find((e) => e.type === pick.type) : undefined;

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="hidden min-h-0 flex-1 overflow-hidden rounded-2xl border border-stone-200 md:flex md:flex-col">
        <div className="flex border-b border-stone-200">
          <div className="w-48 shrink-0 px-4 py-2 text-xs text-stone-500 lg:w-56">{day(RANGE.from)} - {day(RANGE.to)}</div>
          <div className="relative h-8 flex-1">
            {WEEKS.map((w) => (
              <span key={w} className="absolute top-1/2 -translate-y-1/2 pl-1.5 text-[11px] text-stone-500" style={{ left: `${percent(w)}%` }}>
                {day(w)}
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
                        className={cn('absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white transition-transform hover:scale-125', MARKER[e.type], on && 'scale-125 ring-stone-950')}
                        style={{ left: `${percent(e.at)}%` }}
                      />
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
              <span aria-hidden className={cn('size-2.5 shrink-0 rounded-full', MARKER[e.type])} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-stone-950">{a.company.name}</span>
                <span className="block truncate text-xs text-stone-500">{EVENT_LABEL[e.type]}</span>
              </span>
              <span className="shrink-0 text-xs text-stone-500">{day(e.at)}</span>
            </li>
          ))}
      </ul>

      <div className="hidden min-h-6 items-center gap-4 px-1 text-xs text-stone-500 md:flex">
        {(Object.keys(MARKER) as EventType[]).map((t) => (
          <span key={t} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn('size-2 rounded-full', MARKER[t])} />
            {EVENT_LABEL[t]}
          </span>
        ))}
        <span aria-live="polite" className="ml-auto truncate text-stone-700">
          {picked && pickedEvent ? `${picked.company.name}: ${EVENT_LABEL[pickedEvent.type]} on ${day(pickedEvent.at)}` : 'Select a marker'}
        </span>
      </div>
    </div>
  );
}

// ── Map ────────────────────────────────────────────────────────────────────

export function placesOf(apps: DemoApplication[]) {
  const byPlace = new Map<PlaceKey, DemoApplication[]>();
  for (const a of apps) byPlace.set(a.place, [...(byPlace.get(a.place) ?? []), a]);
  return byPlace;
}

/**
 * Map layout (founder, 8 Dec 2026): a real Bay Area base map (bayMap.ts, Natural Earth, drawn in SVG, no tiles) with
 * one pin per place carrying the companies' logos. Selecting a pin lists its applications in a floating panel over
 * the ocean; remote ones are listed apart.
 */
export function MapView({ apps, place, onPlace }: { apps: DemoApplication[]; place: PlaceKey; onPlace?: (p: PlaceKey) => void }) {
  const byPlace = placesOf(apps);
  const selected = byPlace.get(place) ?? [];
  const remote = byPlace.get('remote') ?? [];
  return (
    <div className="relative h-full min-h-[320px] overflow-hidden rounded-xl bg-[#d6e5f4] ring-1 ring-stone-900/[0.06]" style={{ containerType: 'size' }}>
      {/* The map box covers the view, like a background image, keeping its 2:1 shape. */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: 'max(100cqw, 200cqh)', height: 'max(100cqh, 50cqw)' }}>
        <svg viewBox={`0 0 ${BAY_MAP.w} ${BAY_MAP.h}`} aria-hidden className="absolute inset-0 size-full">
          <defs>
            <linearGradient id="bay-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d3e3f3" />
              <stop offset="1" stopColor="#dde9f6" />
            </linearGradient>
          </defs>
          <rect width={BAY_MAP.w} height={BAY_MAP.h} fill="url(#bay-water)" />
          {BAY_LAND.map((d, i) => (
            <path key={i} d={d} fill="#f7f5f1" stroke="#e3dccf" strokeWidth="1" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
          {BAY_ROADS.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#ebe4d8" strokeWidth="1.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {BAY_HIGHWAYS.map((d, i) => (
            <path key={`c${i}`} d={d} fill="none" stroke="#e6d9c3" strokeWidth="4.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {BAY_HIGHWAYS.map((d, i) => (
            <path key={`h${i}`} d={d} fill="none" stroke="#fffdf8" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {BAY_LABELS.map((l) => {
            const p = project(l.lon, l.lat);
            return l.kind === 'city' ? (
              <text key={l.name} x={p.x} y={p.y} textAnchor="middle" fontSize="24" fontWeight="600" letterSpacing="3" fill="#a39b93" style={{ textTransform: 'uppercase' }}>
                {l.name}
              </text>
            ) : (
              <text key={l.name} x={p.x} y={p.y} textAnchor="middle" fontSize="26" fontStyle="italic" fill="#7d9cc0">
                {l.name}
              </text>
            );
          })}
        </svg>
        {[...byPlace.entries()].map(([key, list]) => {
          const p = PLACES[key];
          if ('remote' in p) return null;
          const at = project(p.lon, p.lat);
          const on = key === place;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              aria-label={`${p.label}, ${list.length} ${list.length === 1 ? 'application' : 'applications'}`}
              onClick={onPlace ? () => onPlace(key) : undefined}
              className={cn('group absolute -translate-x-1/2 -translate-y-full pb-1.5 transition-transform duration-200', on ? 'z-10 scale-110' : 'hover:scale-105')}
              style={{ left: `${(at.x / BAY_MAP.w) * 100}%`, top: `${(at.y / BAY_MAP.h) * 100}%` }}
            >
              <span className={cn('flex items-center gap-1 rounded-full bg-white p-1 shadow-[0_6px_16px_rgb(28_25_23/0.16)] ring-1', on ? 'ring-2 ring-stone-900' : 'ring-stone-900/10')}>
                <span className="flex -space-x-1.5">
                  {list.map((a) => (
                    <CompanyMark key={a.id} company={a.company} className="size-7 rounded-full ring-2 ring-white" />
                  ))}
                </span>
                {list.length > 1 && <span className="pr-1.5 pl-0.5 text-xs font-semibold tabular-nums text-stone-900">{list.length}</span>}
              </span>
              {/* Pointer under the bubble, on the exact spot. */}
              <span aria-hidden className={cn('absolute bottom-0 left-1/2 size-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-white ring-1', on ? 'ring-stone-900' : 'ring-stone-900/10')} style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />
            </button>
          );
        })}
      </div>

      {/* Below lg the list is hidden, so the remote applications get their own chip, out of the pins' way. */}
      {remote.length > 0 && (
        <span className="absolute top-3 right-3 inline-flex h-7 items-center gap-1.5 rounded-full bg-white/92 px-2.5 text-xs font-medium text-stone-700 shadow-[0_4px_12px_rgb(28_25_23/0.08)] ring-1 ring-stone-900/[0.06] lg:hidden">
          Remote
          <span className="tabular-nums opacity-70">{remote.length}</span>
        </span>
      )}
      {/* Applications at the selected place, floating over the ocean. Wide screens only: on smaller ones it would cover pins. */}
      <div className="absolute top-3 left-3 hidden max-h-[calc(100%-1.5rem)] w-[min(15rem,calc(100%-1.5rem))] flex-col gap-2 rounded-xl bg-white/92 p-3 lg:flex shadow-[0_8px_24px_rgb(28_25_23/0.1)] ring-1 ring-stone-900/[0.06] backdrop-blur-sm">
        <p className="flex items-center gap-1.5 text-[13px] font-medium text-stone-950">
          <Icon name="pin" size={14} />
          <span className="truncate">{PLACES[place].label}</span>
          <span className="ml-auto text-xs font-normal tabular-nums text-stone-500">{selected.length}</span>
        </p>
        <ul aria-live="polite" className="site-scroll-quiet flex min-h-0 list-none flex-col gap-1.5 overflow-y-auto">
          {selected.map((a) => (
            <li key={a.id} className="flex items-center gap-2.5 rounded-lg bg-white p-2 ring-1 ring-stone-900/[0.06]">
              <CompanyMark company={a.company} className="size-7 rounded-md text-xs" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium text-stone-950">{a.company.name}</span>
                <span className="block truncate text-xs text-stone-500">{a.title}</span>
              </span>
            </li>
          ))}
        </ul>
        {remote.length > 0 && (
          <button
            type="button"
            aria-pressed={place === 'remote'}
            onClick={onPlace ? () => onPlace('remote') : undefined}
            className={cn('inline-flex h-8 shrink-0 items-center gap-2 self-start rounded-full px-3 text-xs font-medium ring-1', place === 'remote' ? 'bg-stone-950 text-white ring-transparent' : 'bg-white text-stone-700 ring-stone-900/10')}
          >
            Remote
            <span className="tabular-nums opacity-70">{remote.length}</span>
          </button>
        )}
      </div>
    </div>
  );
}
