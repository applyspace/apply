'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUp02Icon, FileCheckIcon, PencilEdit02Icon } from '@hugeicons/core-free-icons';
import { useLocale } from '@/components/providers/Providers';
import { Button } from '@/components/ui/button';
import type { HomeDashboard } from '@/lib/homeDashboard';
import type { Locale } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { matchQuestion, type HomeQuestion } from '@/lib/homeQuestions';
import { HomeNextSteps } from './HomeNextSteps';
import { HomeTray, TRAY_ICON } from './HomeTray';

type Turn = { from: 'user'; text: string } | { from: 'apply'; text: string; tray?: HomeQuestion };

const KINDS: HomeQuestion[] = ['interviews', 'followUps', 'offers', 'status'];

/** Picks the singular or plural sentence of the dictionary and fills `{n}` (French counts 0 as singular). */
function plural(locale: Locale, forms: { one: string; many: string }, n: number) {
  return (n === 1 || (locale === 'fr' && n === 0) ? forms.one : forms.many).replace('{n}', String(n));
}

/**
 * Home as a conversation. At rest: the greeting, the question field and the day's cards. Once something is
 * asked, the field moves to the bottom and each answer shows its cards. Answers are computed from the user's data.
 */
export function HomeChat({ data, canCreate }: { data: HomeDashboard; canCreate: boolean }) {
  const { t: dict, locale } = useLocale();
  const t = dict.home;
  const copy = t.chat;
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (turns.length > 0) endRef.current?.scrollIntoView({ block: 'end' });
  }, [turns]);

  const counts: Record<HomeQuestion, number> = {
    interviews: data.totals.upcomingInterviews,
    followUps: data.followUpCount,
    offers: data.totals.newOffers,
    status: data.totals.applications,
  };
  const leadParts = (['interviews', 'followUps', 'offers'] as const)
    .filter((kind) => counts[kind] > 0)
    .map((kind) => plural(locale, copy.lead[kind], counts[kind]));
  const lead = leadParts.length > 0 ? leadParts : [copy.lead.none];

  /** One answer: a sentence and its cards, or what will show up there when there is nothing yet. */
  function answer(kind: HomeQuestion): Turn {
    const n = counts[kind];
    if (n === 0) return { from: 'apply', text: kind === 'status' ? t.empty.body : t[kind].empty };
    const text = plural(locale, copy.answer[kind], n).replace('{active}', String(data.totals.active));
    return { from: 'apply', text, tray: kind };
  }

  function ask(text: string, kind: HomeQuestion | null) {
    setTurns((prev) => [...prev, { from: 'user', text }, kind ? answer(kind) : { from: 'apply', text: copy.unknown }]);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    ask(text, matchQuestion(text));
    setDraft('');
  }

  const field = (
    <form
      onSubmit={submit}
      className="flex w-full items-center gap-2 rounded-full bg-card p-1.5 pl-5 ring-1 ring-stone-900/[0.12] transition-shadow focus-within:ring-2 focus-within:ring-stone-950"
    >
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={copy.placeholder}
        aria-label={copy.placeholder}
        className="h-10 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-stone-500"
      />
      <Button type="submit" size="icon-lg" aria-label={copy.send} disabled={!draft.trim()}>
        <HugeiconsIcon icon={ArrowUp02Icon} size={18} aria-hidden="true" />
      </Button>
    </form>
  );

  const suggestions = (centred: boolean) => (
    <div className={cn('flex gap-1.5 max-sm:w-full max-sm:overflow-x-auto max-sm:p-px', centred && 'sm:justify-center')}>
      {KINDS.map((kind) => (
        <button
          key={kind}
          type="button"
          onClick={() => ask(copy.ask[kind], kind)}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-stone-100 px-3 text-[13px] font-medium text-stone-700 outline-none transition-colors hover:bg-stone-200 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <HugeiconsIcon icon={kind === 'status' ? FileCheckIcon : TRAY_ICON[kind].icon} size={14} strokeWidth={1.8} aria-hidden="true" />
          {copy.ask[kind]}
        </button>
      ))}
    </div>
  );

  if (turns.length === 0)
    return (
      <div className="mx-auto flex w-full max-w-[70rem] flex-col px-4 pt-14 pb-10 sm:px-8 md:pt-24">
        <div className="mx-auto flex w-full max-w-[42rem] flex-col items-center text-center">
          <h1 className="font-display text-[2.75rem] leading-none text-foreground sm:text-[3.5rem]">
            {data.firstName ? t.greeting.replace('{name}', data.firstName) : t.greetingAnonymous}.
          </h1>
          <p className="mt-4 font-mono text-sm [font-weight:500] text-balance text-muted-foreground">
            {lead.map((part, i) => (
              <Fragment key={part}>
                <span className="whitespace-nowrap">
                  {part}
                  {i < lead.length - 1 ? ',' : '.'}
                </span>{' '}
              </Fragment>
            ))}
          </p>
          <div className="mt-9 w-full">{field}</div>
          <div className="mt-3 w-full">{suggestions(true)}</div>
        </div>
        <div className="mt-14 grid gap-3 md:mt-16 lg:grid-cols-3">
          {(['interviews', 'followUps', 'offers'] as const).map((kind) => (
            <HomeTray key={kind} kind={kind} data={data} limit={3} />
          ))}
        </div>
        <HomeNextSteps data={data} canCreate={canCreate} />
      </div>
    );

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[46rem] flex-col px-4 sm:px-8">
      <div className="flex justify-end pt-6">
        <Button variant="ghost" size="sm" onClick={() => setTurns([])}>
          <HugeiconsIcon icon={PencilEdit02Icon} size={15} aria-hidden="true" />
          {copy.newChat}
        </Button>
      </div>
      <div role="log" aria-label={copy.log} className="flex flex-1 flex-col gap-6 py-6">
        {turns.map((turn, i) =>
          turn.from === 'user' ? (
            <p key={i} className="mt-4 max-w-[80%] self-end rounded-2xl bg-stone-100 px-4 py-2.5 text-[15px] text-foreground first:mt-0">
              {turn.text}
            </p>
          ) : (
            <div key={i} className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
              <p className="text-[15px] leading-relaxed text-foreground">{turn.text}</p>
              {turn.tray && <HomeTray kind={turn.tray} data={data} wide />}
            </div>
          ),
        )}
        <div ref={endRef} className="h-32 shrink-0" />
      </div>
      <div className="sticky bottom-0 -mt-32 flex flex-col gap-3 bg-background pt-3 pb-6">
        {suggestions(false)}
        {field}
      </div>
    </div>
  );
}
