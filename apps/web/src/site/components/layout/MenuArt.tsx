/**
 * Product menu illustrations (founder, 7 Dec 2026, modelled on a reference with small interface cards on soft
 * panels): one tiny piece of the interface per step, on the flat grey panel (founder, 8 Dec 2026). Decorative, plain
 * HTML, in the ink of the parent.
 */
const card = 'w-[78%] rounded-xl bg-white p-3 text-left shadow-[0_6px_18px_rgb(44_13_41/0.10)]';
const bar = 'h-1.5 rounded-full bg-stone-200';

function Find() {
  return (
    <div className={card}>
      <div className="flex items-center gap-1.5 rounded-md bg-stone-100 px-2 py-1 text-[10px] text-stone-500">
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        Product Designer, San Francisco
      </div>
      {['#f6d0d9', '#cfe2f6', '#e3d8fa'].map((c, i) => (
        <div key={c} className="mt-2 flex items-center gap-2">
          <span className="size-4 shrink-0 rounded-[5px]" style={{ background: c }} />
          <span className={bar} style={{ width: `${70 - i * 14}%` }} />
        </div>
      ))}
    </div>
  );
}

function Apply() {
  return (
    <div className={card}>
      <p className="text-[10px] font-semibold text-stone-900">Cover letter</p>
      <div className="mt-2 space-y-1.5">
        <span className="block h-1.5 w-[92%] rounded-full bg-[#fbe3a8]" />
        <span className={`block w-[80%] ${bar}`} />
        <span className="flex items-center gap-0.5">
          <span className={`block w-[54%] ${bar}`} />
          <span className="h-2.5 w-px bg-stone-900" />
        </span>
      </div>
      <span className="mt-2.5 inline-flex rounded-full bg-stone-950 px-2 py-0.5 text-[9px] font-medium text-white">2 suggestions</span>
    </div>
  );
}

function Track() {
  const cols = [
    { dot: '#a8a29e', cards: 2 },
    { dot: '#60a5fa', cards: 1 },
    { dot: '#4ade80', cards: 1 },
  ];
  return (
    <div className={`${card} grid grid-cols-3 gap-1.5`}>
      {cols.map((c, i) => (
        <div key={i}>
          <span className="block size-1.5 rounded-full" style={{ background: c.dot }} />
          {Array.from({ length: c.cards }).map((_, j) => (
            <span key={j} className="mt-1.5 block rounded-md border border-stone-200 p-1">
              <span className={`block w-[80%] ${bar}`} />
              <span className="mt-1 block h-1 w-[50%] rounded-full bg-stone-100" />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function Prepare() {
  const items = [
    { label: 'Rehearse the case', done: true },
    { label: 'Bring two artefacts', done: false },
    { label: 'Questions to ask', done: false },
  ];
  return (
    <div className={card}>
      <p className="text-[10px] font-semibold text-stone-900">Design case</p>
      <ul className="mt-1.5 space-y-1">
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-1.5 text-[9.5px] text-stone-700">
            <span className={`flex size-2.5 items-center justify-center rounded-[3px] ${it.done ? 'bg-stone-950' : 'border border-stone-300'}`}>
              {it.done && (
                <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              )}
            </span>
            {it.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

const ART = { find: Find, apply: Apply, track: Track, prepare: Prepare } as const;
export type MenuArtKey = keyof typeof ART;

export function MenuArt({ name }: { name: MenuArtKey }) {
  const Art = ART[name];
  return <Art />;
}
