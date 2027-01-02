import { APPLICATIONS, COMPANIES, OFFERS, PROCESS, STEPS } from '@/site/components/demos/data';
import { CompanyMark, Icon } from '@/site/components/demos/parts';
import { Plume } from '@/site/components/ui/Plume';
import { cn } from '@/site/lib/cn';

/*
 * The Apps section's pictures: small, inert pieces of the real product on each card's grey
 * panel, from the demo data (John Doe, the offers, the Airbnb process) with the companies' Brandfetch icons. Everything
 * is sized in em on a stage 36em wide (`.home-app-stage`, site.css), so a picture shrinks with its card.
 */

const SHADOW = 'shadow-[0_0.2em_0.6em_rgb(44_13_41/0.06),0_1.8em_3.6em_-1.2em_rgb(44_13_41/0.24)] ring-1 ring-stone-900/[0.08]';

/** The three window buttons of macOS. */
function WindowDots() {
  return (
    <span className="flex items-center gap-[0.45em]">
      <span className="size-[0.72em] rounded-full bg-[#ff5f57]" />
      <span className="size-[0.72em] rounded-full bg-[#febc2e]" />
      <span className="size-[0.72em] rounded-full bg-[#28c840]" />
    </span>
  );
}

/** Desktop app: the Offers page of the Mac app, with the searches running and the newest offers on top. */
function DesktopArt() {
  return (
    <div className={cn('absolute top-[3.2em] left-[3em] flex h-[22em] w-[30em] flex-col overflow-hidden rounded-[1em] bg-white', SHADOW)}>
      <div className="flex h-[2.4em] shrink-0 items-center border-b border-stone-100 px-[0.9em]">
        <WindowDots />
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="flex w-[3.4em] shrink-0 flex-col items-center gap-[0.3em] border-r border-stone-100 bg-stone-50 py-[0.8em]">
          {/* The demo user's photo (John Doe, a smiling head-and-shoulders portrait on a plain background; Unsplash
              photo 1633332755192-727a05c4013d, Unsplash License). */}
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny local photo of the demo user */}
          <img src="/demo-avatar.jpg" alt="" className="mb-[0.5em] size-[1.7em] rounded-full ring-1 ring-stone-900/10" />
          {/* Same pages and icons as the app's sidebar, the active one on a flat grey. */}
          {(['home', 'offers', 'applications', 'chat', 'profile'] as const).map((n) => (
            <span key={n} className={cn('flex size-[2.1em] items-center justify-center rounded-[0.55em]', n === 'offers' ? 'bg-stone-200 text-stone-950' : 'text-stone-500')}>
              <Icon name={n} className="size-[1.2em]" />
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex h-[3.3em] items-center justify-between gap-[0.8em] border-b border-stone-100 px-[1.2em]">
            <p className="text-[1.15em] font-semibold tracking-tight text-stone-950">
              Offers <span className="text-stone-400 tabular-nums">24</span>
            </p>
            <span className="inline-flex items-center gap-[0.45em] rounded-full bg-emerald-50 px-[0.7em] py-[0.25em] text-[0.82em] text-emerald-800">
              <span className="size-[0.5em] rounded-full bg-emerald-500" />
              Searching
            </span>
          </div>
          <ul>
            {OFFERS.slice(0, 4).map((o, i) => (
              <li key={o.id} className="flex items-center gap-[0.8em] border-b border-stone-100 px-[1.2em] py-[0.75em]">
                <CompanyMark company={o.company} className="size-[2.3em] rounded-[0.55em]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[1.02em] font-semibold tracking-tight text-stone-950">{o.title}</p>
                  <p className="truncate text-[0.88em] text-stone-500">
                    <span translate="no">{o.company.name}</span> · {o.mode}
                  </p>
                </div>
                {i < 2 ? (
                  <span className="shrink-0 rounded-full bg-stone-950 px-[0.6em] py-[0.2em] text-[0.75em] text-white">New</span>
                ) : (
                  <span className="shrink-0 text-[0.82em] text-stone-400">{o.posted}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Mobile app: today's design case at Airbnb on a phone, with what is left to prepare. */
function MobileArt() {
  const round = STEPS.find((s) => s.state === 'next') ?? STEPS[0];
  // The round's prep notes, said shorter for the phone's width.
  const prep = [
    { text: 'Rehearse the case', done: true },
    { text: 'Bring two artefacts', done: true },
    { text: 'A trade-off to revisit', done: false },
  ];
  return (
    <div className={cn('absolute top-[2.2em] left-1/2 h-[26em] w-[16em] -translate-x-1/2 rounded-[2.6em] bg-white p-[0.45em]', SHADOW)}>
      <div className="relative h-full overflow-hidden rounded-[2.2em] bg-stone-50">
        <span className="absolute top-[0.6em] left-1/2 h-[1.3em] w-[4.4em] -translate-x-1/2 rounded-full bg-stone-950" />
        <div className="flex h-[2.5em] items-center justify-between px-[1.6em] text-[0.82em] font-semibold text-stone-950">
          <span>9:41</span>
          <span className="flex h-[0.9em] w-[1.8em] items-center rounded-[0.3em] p-[0.12em] ring-1 ring-stone-900/40">
            <span className="h-full w-3/4 rounded-[0.15em] bg-stone-950" />
          </span>
        </div>
        <div className="px-[1em] pt-[0.5em]">
          <p className="text-[1.5em] font-semibold tracking-tight text-stone-950">Today</p>
          <div className="mt-[0.6em] flex items-center gap-[0.65em] rounded-[1em] bg-brand-100 p-[0.75em]">
            <CompanyMark company={PROCESS.company} className="size-[2.1em] rounded-[0.55em]" />
            <div className="min-w-0">
              <p className="truncate text-[1.02em] font-semibold tracking-tight text-stone-950">{round.stage}</p>
              <p className="truncate text-[0.85em] text-stone-600">
                {round.time} · <span translate="no">{PROCESS.company.name}</span>
              </p>
            </div>
          </div>
          <p className="mt-[0.9em] text-[0.88em] font-semibold text-stone-950">Prep notes</p>
          <ul className="mt-[0.45em] space-y-[0.35em]">
            {prep.map((p) => (
              <li key={p.text} className="flex items-center gap-[0.55em] rounded-[0.75em] bg-white px-[0.65em] py-[0.55em] ring-1 ring-stone-900/[0.05]">
                <span
                  className={cn(
                    'flex size-[1.15em] shrink-0 items-center justify-center rounded-[0.35em] border',
                    p.done ? 'border-green-600/20 bg-green-100 text-green-600' : 'border-stone-300 bg-white',
                  )}
                >
                  {p.done && <Icon name="tick" strokeWidth={2.4} className="size-[0.8em]" />}
                </span>
                <span className={cn('truncate text-[0.86em]', p.done ? 'text-stone-500 line-through decoration-stone-300' : 'text-stone-800')}>{p.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Chrome extension: an offer on a careers page, saved to Apply from the extension's panel. */
function ExtensionArt() {
  const offer = APPLICATIONS.find((a) => a.company === COMPANIES.marea) ?? APPLICATIONS[0];
  return (
    <div className={cn('absolute top-[3em] left-[2.4em] h-[22em] w-[31.2em] overflow-hidden rounded-[1em] bg-white', SHADOW)}>
      <div className="flex h-[2.6em] items-end gap-[0.9em] bg-stone-100 px-[0.9em]">
        <span className="flex h-full items-center">
          <WindowDots />
        </span>
        <span className="flex h-[2em] max-w-[14em] min-w-0 items-center gap-[0.5em] rounded-t-[0.7em] bg-white px-[0.8em]">
          <CompanyMark company={offer.company} className="size-[1.05em] rounded-[0.25em] ring-0" />
          <span className="truncate text-[0.8em] text-stone-700">{offer.title}</span>
        </span>
      </div>
      <div className="flex h-[2.8em] items-center gap-[0.55em] border-b border-stone-100 px-[0.9em]">
        <Icon name="left" className="size-[1.1em] text-stone-400" />
        <Icon name="right" className="size-[1.1em] text-stone-300" />
        <span className="flex h-[1.85em] min-w-0 flex-1 items-center rounded-full bg-stone-100 px-[0.9em]">
          <span className="truncate text-[0.8em] text-stone-500">airbnb.com/careers</span>
        </span>
        <span className="flex size-[1.9em] shrink-0 items-center justify-center rounded-[0.55em] bg-brand-100 text-[#3D012D] ring-1 ring-brand-300">
          <Plume className="h-auto w-[1.15em]" />
        </span>
      </div>
      <div className="px-[1.6em] pt-[1.3em]">
        <CompanyMark company={offer.company} className="size-[2.6em] rounded-[0.65em]" />
        <p className="mt-[0.7em] max-w-[9em] text-[1.4em] leading-[1.15] font-semibold tracking-tight text-stone-950">{offer.title}</p>
        <p className="mt-[0.5em] text-[0.86em] text-stone-500">San Francisco · Hybrid</p>
        <p className="mt-[1.1em] text-[0.86em] font-semibold text-stone-700">About the role</p>
        <p className="mt-[0.3em] max-w-[16em] text-[0.8em] leading-[1.5] text-stone-400">Shape how guests find and book a place to stay, with a team of six designers.</p>
      </div>
      <div className={cn('absolute top-[5.8em] right-[0.8em] w-[14.2em] rounded-[0.9em] bg-white p-[0.85em]', SHADOW)}>
        <div className="flex items-center gap-[0.45em]">
          <Plume className="h-auto w-[1.2em] text-[#3D012D]" />
          <p className="text-[0.92em] font-semibold text-stone-950">Save to Apply</p>
        </div>
        <div className="mt-[0.7em] flex items-start gap-[0.6em] rounded-[0.7em] bg-stone-50 p-[0.6em] ring-1 ring-stone-900/[0.05]">
          <CompanyMark company={offer.company} className="size-[2em] rounded-[0.5em]" />
          <div className="min-w-0">
            <p className="text-[0.9em] leading-[1.2] font-semibold tracking-tight text-stone-950">{offer.title}</p>
            <p className="mt-[0.25em] truncate text-[0.78em] text-stone-500">
              <span translate="no">{offer.company.name}</span> · {offer.salary}
            </p>
          </div>
        </div>
        <div className="mt-[0.7em] flex h-[2.3em] items-center justify-center rounded-full bg-stone-950 text-[0.86em] text-white">Save offer</div>
      </div>
    </div>
  );
}

const ART = { desktop: DesktopArt, mobile: MobileArt, extension: ExtensionArt };

export function AppArt({ name }: { name: keyof typeof ART }) {
  const Art = ART[name];
  return (
    <div aria-hidden inert className="home-app-stage">
      <Art />
    </div>
  );
}
