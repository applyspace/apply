'use client';

import { useEffect, useRef, useState } from 'react';
import { buttonStyles } from '@/site/components/ui/buttonStyles';
import type { Ui } from '@/site/content/ui';
import { joinAlpha, type JoinResult } from '@/site/lib/alpha';
import { LOOPS_FORM_ID } from '@/site/lib/env';
import { track } from '@/site/lib/track';

/** Plain strings only: the "joined" sentence is split around the address. */
export type AlphaLabels = Omit<Ui['alpha'], 'joined'> & { joinedBefore: string; joinedAfter: string };

/** Email field of /alpha. The confirmation replaces the form in the same space, and takes the focus. */
export function AlphaForm({ labels, privacyHref }: { labels: AlphaLabels; privacyHref: string }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | JoinResult>('idle');
  const joinedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state === 'joined') joinedRef.current?.focus();
  }, [state]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending');
    const result = await joinAlpha({ fetch: window.fetch.bind(window), formId: LOOPS_FORM_ID, email });
    setState(result);
    if (result === 'joined') track('alpha_joined', { source: 'website' });
    else inputRef.current?.focus();
  }

  if (state === 'joined') {
    return (
      <div ref={joinedRef} tabIndex={-1} role="status" className="min-h-[156px] outline-none">
        <p className="font-display text-[28px] leading-tight text-stone-950">{labels.joinedTitle}</p>
        <p className="text-body mt-3 text-pretty break-words text-stone-600">
          {labels.joinedBefore}
          <strong className="font-semibold text-stone-950">{email.trim()}</strong>
          {labels.joinedAfter}
        </p>
      </div>
    );
  }

  const error =
    state === 'invalid' ? labels.invalid : state === 'too-many' ? labels.tooMany : state === 'failed' ? labels.failed : null;

  return (
    <form onSubmit={onSubmit} noValidate className="min-h-[156px]">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="alpha-email" className="sr-only">
          {labels.emailLabel}
        </label>
        <input
          ref={inputRef}
          id="alpha-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setState('idle');
          }}
          placeholder={labels.emailPlaceholder}
          aria-invalid={state === 'invalid'}
          aria-describedby="alpha-error alpha-note"
          className="h-[50px] w-full min-w-0 shrink-0 rounded-full border border-stone-300 bg-white px-5 text-base text-stone-950 outline-none transition-shadow placeholder:text-stone-500 focus:border-stone-400 focus:ring-3 focus:ring-stone-200 sm:flex-1 sm:shrink"
        />
        <button type="submit" disabled={state === 'sending'} data-cta="alpha-submit" className={buttonStyles('primary', 'lg', 'w-full shrink-0 sm:w-auto')}>
          {state === 'sending' ? labels.sending : labels.submit}
        </button>
      </div>
      {/* Always present, so an error never moves the note under it. */}
      <p id="alpha-error" role="alert" className="mt-2.5 min-h-5 text-sm text-red-700">
        {error}
      </p>
      <p id="alpha-note" className="mt-1 text-sm text-pretty text-stone-600">
        {labels.noteBefore}{' '}
        <a href={privacyHref} className="text-stone-950 underline underline-offset-4 hover:no-underline">
          {labels.noteLink}
        </a>
      </p>
    </form>
  );
}
