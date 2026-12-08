import type { DemoApplication, PlaceKey } from './data';
import { PLACES } from './data';
import { BAY_HIGHWAYS, BAY_LABELS, BAY_LAND, BAY_MAP, BAY_ROADS, project } from './bayMap';
import { CompanyMark, Icon } from './parts';
import { cn } from '@/site/lib/cn';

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
