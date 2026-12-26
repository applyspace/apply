'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Ui } from '@/site/content/ui';
import { ALPHA_ANCHOR, joinAlpha, type JoinResult } from '@/site/lib/alpha';
import { LOOPS_FORM_ID } from '@/site/lib/env';
import { track } from '@/site/lib/track';

/**
 * The alpha email field: one pill with its button inside (`.alpha-*` in site.css). The confirmation takes the place of
 * the pill, at the same height, and an error shows under it without taking any space, so nothing moves.
 * `anchor` marks the hero's field, the target of every "Join the alpha" link: following one puts the cursor in it.
 */
export function AlphaForm({ labels, placement, anchor = false }: { labels: Ui['alpha']; placement: 'hero' | 'closing'; anchor?: boolean }) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | JoinResult>('idle');
  const joinedRef = useRef<HTMLParagraphElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state === 'joined') joinedRef.current?.focus();
  }, [state]);

  useEffect(() => {
    if (!anchor) return;
    const focus = () => inputRef.current?.focus({ preventScroll: true });
    if (window.location.hash === `#${ALPHA_ANCHOR}`) focus();
    // Already on the home page: there is no new page to mount.
    let timer: number | undefined;
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.(`a[href$="#${ALPHA_ANCHOR}"]`)) {
        timer = window.setTimeout(() => {
          focus();
          // The router does not scroll again when the address already ends with the anchor.
          window.scrollTo({ top: 0 });
        }, 50);
      }
    };
    document.addEventListener('click', onClick);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('click', onClick);
    };
  }, [anchor]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending');
    const result = await joinAlpha({ fetch: window.fetch.bind(window), formId: LOOPS_FORM_ID, email });
    setState(result);
    if (result === 'joined') track('alpha_joined', { placement });
    else inputRef.current?.focus();
  }

  const error =
    state === 'invalid' ? labels.invalid : state === 'too-many' ? labels.tooMany : state === 'failed' ? labels.failed : null;

  return (
    <div id={anchor ? ALPHA_ANCHOR : undefined} className="alpha-form">
      {state === 'joined' ? (
        <p ref={joinedRef} tabIndex={-1} role="status" className="alpha-joined">
          {labels.joined}
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="alpha-pill">
          <label htmlFor={`${id}-email`} className="sr-only">
            {labels.emailLabel}
          </label>
          <Input
            ref={inputRef}
            id={`${id}-email`}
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
            aria-describedby={error ? `${id}-error` : undefined}
            className="h-full flex-1 rounded-full border-0 bg-transparent py-0 pr-3 pl-5 text-base font-medium tracking-[-0.04em] text-stone-950 shadow-none placeholder:text-stone-500 focus-visible:ring-0 aria-invalid:ring-0 md:text-base"
          />
          <Button type="submit" disabled={state === 'sending'} data-cta={`alpha-${placement}`} className="mr-[5px] h-[42px] rounded-full bg-stone-950 px-5 text-sm font-semibold tracking-[-0.06em] hover:bg-stone-900">
            {state === 'sending' ? labels.sending : labels.submit}
          </Button>
        </form>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="alpha-error">
          {error}
        </p>
      )}
    </div>
  );
}
