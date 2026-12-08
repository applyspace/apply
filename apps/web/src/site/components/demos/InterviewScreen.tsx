import { DemoDay } from './DemoDay';
import { PROCESS, STEPS, type InterviewStep } from './data';
import { AppWindow, CompanyMark, Icon, PageHeader } from './parts';
import * as motion from 'motion/react-client';
import { cn } from '@/site/lib/cn';

export type InterviewState = { step: number; checked: string[] };

/** Prep items already ticked: every item of past rounds, the first one of the next round. */
export const INTERVIEW_INITIAL: InterviewState = {
  step: STEPS.findIndex((s) => s.state === 'next'),
  checked: STEPS.flatMap((s) => (s.state === 'done' ? s.prep.map((_, i) => `${s.id}-${i}`) : s.state === 'next' ? [`${s.id}-0`] : [])),
};

type Handlers = {
  onStep?: (i: number) => void;
  onStepKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  onCheck?: (key: string) => void;
  /** Milliseconds before the demo moves on by itself: the selected round shows a progress bar for that long. */
  playMs?: number;
  /** Home: a true 16:9 window that fades out at the bottom (founder, 8 Dec 2026). */
  wide?: boolean;
};

const STATE_LABEL: Record<InterviewStep['state'], string> = { done: 'Done', next: 'Up next', later: 'Later' };
const STATE_TONE: Record<InterviewStep['state'], string> = {
  done: 'bg-green-50 text-green-700 ring-green-600/15',
  next: 'bg-brand-50 text-brand-800 ring-brand-600/20',
  later: 'bg-stone-50 text-stone-600 ring-stone-900/10',
};
const AVATAR_TINTS = ['bg-[#fde7d9] text-[#8a3b12]', 'bg-[#e3ecfb] text-[#1d4290]', 'bg-[#e6f4ea] text-[#1f6a3a]', 'bg-[#f3e6fa] text-[#6b2a86]'];

const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** Each block of the round panel rises in, one after the other, when the round changes (CSS, motion-safe only). */
const rise = (i: number): React.CSSProperties => ({ animationDelay: `${i * 70}ms` });

/**
 * One interview process, as a real app screen (founder, 8 Dec 2026: a true 16:9 window, a real design, an animation
 * between rounds). Left: the rounds as a vertical stepper (ARIA tabs). Right: the selected round, with the people,
 * the prep checklist, the questions and, for past rounds, the debrief.
 */
export function InterviewScreen({ state, onStep, onStepKeyDown, onCheck, playMs, wide = false }: { state: InterviewState } & Handlers) {
  const step = STEPS[state.step];
  const done = step.prep.filter((_, i) => state.checked.includes(`${step.id}-${i}`)).length;
  return (
    <AppWindow active="interviews" rail className={cn(wide && 'lg:aspect-video lg:[mask-image:linear-gradient(to_bottom,#000_86%,transparent)]')}>
      <div className="flex h-full flex-col">
        <PageHeader title="Interviews">
          <span className="ml-auto inline-flex min-w-0 items-center gap-2.5 text-[13px] text-stone-500">
            <CompanyMark company={PROCESS.company} className="size-6 rounded-md text-[11px]" />
            <span className="truncate">
              <span className="font-medium text-stone-950">{PROCESS.company.name}</span> · {PROCESS.title}
            </span>
          </span>
        </PageHeader>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Rounds */}
          <div className="flex shrink-0 flex-col border-b border-stone-200 bg-stone-50/60 p-3 lg:w-[250px] lg:border-r lg:border-b-0 lg:p-4">
            <p className="hidden px-2 pb-2 text-xs font-medium text-stone-500 lg:block">
              Process · {STEPS.filter((s) => s.state === 'done').length} of {STEPS.length} done
            </p>
            <div role="tablist" aria-label="Interview rounds" aria-orientation="vertical" className="grid grid-cols-5 gap-1 lg:flex lg:flex-col lg:gap-0.5">
              {STEPS.map((s, i) => {
                const on = i === state.step;
                const last = i === STEPS.length - 1;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    id={`interview-tab-${s.id}`}
                    aria-selected={on}
                    aria-controls="interview-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={onStep ? () => onStep(i) : undefined}
                    onKeyDown={onStepKeyDown}
                    className={cn(
                      'relative flex min-w-0 flex-col items-center gap-1.5 rounded-xl p-2 text-left transition-[background-color,box-shadow] duration-300 lg:flex-row lg:items-start lg:gap-3 lg:px-2.5 lg:py-2.5',
                      !on && 'hover:bg-white/70',
                    )}
                  >
                    {/* The selected round's card slides from round to round (motion). */}
                    {on && (
                      <motion.span
                        aria-hidden
                        layoutId="interview-round"
                        transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                        className="absolute inset-0 rounded-xl bg-white shadow-[0_1px_2px_rgb(28_25_23/0.06)] ring-1 ring-stone-900/[0.07]"
                      />
                    )}
                    {/* Connector to the next round (desktop) */}
                    {!last && (
                      <span aria-hidden className={cn('absolute top-[34px] left-[21px] hidden h-[calc(100%-14px)] w-px lg:block', s.state === 'done' ? 'bg-green-300' : 'bg-stone-200')} />
                    )}
                    <span
                      aria-hidden
                      className={cn(
                        'relative z-[1] flex size-[22px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition-shadow duration-300',
                        s.state === 'done' && 'bg-green-500 text-white',
                        s.state === 'next' && 'bg-brand-600 text-white',
                        s.state === 'later' && 'bg-white text-stone-500 ring-1 ring-stone-300',
                        on && 'ring-4 ring-stone-900/[0.06]',
                      )}
                    >
                      {s.state === 'done' ? <Icon name="tick" size={12} /> : i + 1}
                    </span>
                    <span className="sr-only">{STATE_LABEL[s.state]}, </span>
                    <span className="relative hidden min-w-0 sm:block">
                      <span className={cn('block truncate text-[13px] leading-5 font-medium transition-colors', on ? 'text-stone-950' : 'text-stone-700')}>{s.stage}</span>
                      <span className="hidden truncate text-xs leading-4 text-stone-500 lg:block">{s.on ? <DemoDay iso={s.on} time={s.time} /> : s.when}</span>
                    </span>
                    {/* Autoplay timer under the selected round */}
                    {on && playMs ? (
                      <span aria-hidden className="absolute inset-x-2.5 bottom-0 h-0.5 overflow-hidden rounded-full bg-stone-100">
                        <span key={s.id} className="interview-timer block h-full origin-left rounded-full bg-stone-400" style={{ animationDuration: `${playMs}ms` }} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            {/* The offer behind the process */}
            <div className="mt-auto hidden rounded-xl border border-stone-200 bg-white p-3 lg:block">
              <div className="flex items-center gap-2.5">
                <CompanyMark company={PROCESS.company} className="size-8 rounded-lg" />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-stone-950">{PROCESS.title}</span>
                  <span className="block truncate text-xs text-stone-500">{PROCESS.company.name}</span>
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-stone-600">
                <span className="rounded-md bg-stone-100 px-1.5 py-0.5">{PROCESS.place}</span>
                <span className="rounded-md bg-stone-100 px-1.5 py-0.5 tabular-nums">{PROCESS.salary}</span>
              </div>
            </div>
          </div>

          {/* Selected round */}
          <div role="tabpanel" id="interview-panel" aria-labelledby={`interview-tab-${step.id}`} key={step.id} className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden p-4 sm:p-5 lg:p-6">
            <div className="interview-rise flex flex-wrap items-start justify-between gap-3" style={rise(0)}>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <p className="text-lg font-semibold tracking-tight text-stone-950 sm:text-xl">{step.stage}</p>
                  <span className={cn('inline-flex h-6 items-center rounded-full px-2 text-xs font-medium ring-1 ring-inset', STATE_TONE[step.state])}>{STATE_LABEL[step.state]}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-stone-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="calendar" size={14} />
                    {step.on ? <DemoDay iso={step.on} time={step.time} /> : step.when}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="clock" size={14} />
                    {step.format}
                  </span>
                </div>
              </div>
              <span className="hidden text-xs tabular-nums text-stone-500 sm:block">
                Round {state.step + 1} of {STEPS.length}
              </span>
            </div>

            <div className="grid shrink-0 gap-3 md:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-3">
                <div className="interview-rise rounded-xl border border-stone-200 bg-white p-4" style={rise(1)}>
                  <p className="text-xs font-medium text-stone-500">{step.state === 'done' ? 'You met' : 'You’ll meet'}</p>
                  <ul className="mt-3 flex list-none flex-col gap-2.5">
                    {step.people.map((p, i) => (
                      <li key={p.name} className="flex items-center gap-3">
                        <span aria-hidden className={cn('flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold', AVATAR_TINTS[(state.step + i) % AVATAR_TINTS.length])}>
                          {initials(p.name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-stone-950">{p.name}</span>
                          <span className="block truncate text-xs text-stone-500">{p.role}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                {step.debrief ? (
                  <div className="interview-rise rounded-xl bg-stone-50 p-4 ring-1 ring-stone-900/[0.05] ring-inset" style={rise(2)}>
                    <p className="text-xs font-medium text-stone-500">Debrief</p>
                    <p className="mt-2 text-[13px] leading-[1.55] text-stone-700">{step.debrief}</p>
                  </div>
                ) : (
                  <div className="interview-rise hidden rounded-xl border border-dashed border-stone-200 p-4 md:block" style={rise(2)}>
                    <p className="text-xs font-medium text-stone-500">Debrief</p>
                    <p className="mt-2 text-[13px] leading-[1.55] text-stone-400">Your notes after the round go here.</p>
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-col gap-3">
                <div className="interview-rise rounded-xl border border-stone-200 bg-white p-4" style={rise(2)}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-stone-500">Prep notes</p>
                    <span className="text-xs tabular-nums text-stone-500">
                      {done}/{step.prep.length}
                    </span>
                  </div>
                  <span aria-hidden className="mt-2 block h-1 overflow-hidden rounded-full bg-stone-100">
                    <span className="block h-full rounded-full bg-green-500 transition-[width] duration-500" style={{ width: `${(done / step.prep.length) * 100}%` }} />
                  </span>
                  <ul className="mt-2 flex list-none flex-col">
                    {step.prep.map((item, i) => {
                      const key = `${step.id}-${i}`;
                      const on = state.checked.includes(key);
                      return (
                        <li key={key}>
                          <button type="button" role="checkbox" aria-checked={on} onClick={onCheck ? () => onCheck(key) : undefined} className="-mx-1.5 flex min-h-8 w-[calc(100%+12px)] items-center gap-2.5 rounded-lg px-1.5 text-left text-[13px] hover:bg-stone-50">
                            <span aria-hidden className={cn('flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors', on ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 bg-white')}>
                              {on && <Icon name="tick" size={11} />}
                            </span>
                            <span className={cn('min-w-0 truncate', on ? 'text-stone-400 line-through decoration-stone-300' : 'text-stone-900')}>{item}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div className="interview-rise rounded-xl border border-stone-200 bg-white p-4" style={rise(3)}>
                  <p className="text-xs font-medium text-stone-500">Questions to ask</p>
                  <ul className="mt-2.5 flex list-none flex-col gap-2">
                    {step.questions.map((q) => (
                      <li key={q} className="flex items-start gap-2 text-[13px] leading-5 text-stone-800">
                        <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full bg-brand-400" />
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="interview-rise hidden shrink-0 rounded-xl border border-stone-200 bg-white p-4 md:block" style={rise(4)}>
              <p className="text-xs font-medium text-stone-500">Files</p>
              {step.files.length ? (
                <ul className="mt-2.5 flex list-none flex-wrap gap-2">
                  {step.files.map((f) => (
                    <li key={f} className="inline-flex h-8 items-center gap-2 rounded-lg bg-stone-50 px-2.5 text-[13px] text-stone-800 ring-1 ring-stone-900/[0.06] ring-inset">
                      <Icon name="pdf" size={14} />
                      {f}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2.5 text-[13px] text-stone-400">Nothing yet. Drop a brief or slides here.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppWindow>
  );
}
