'use client';

import { useActionState } from 'react';
import { joinBeta, type BetaState } from '@/site/actions/beta';

const MESSAGES: Record<Exclude<BetaState['status'], 'idle'>, string> = {
  joined: "You're on the list. We'll email you when your spot opens.",
  invalid: 'This email looks off. Check it and try again.',
  error: 'Something went wrong. Try again in a moment.',
};

/** The only call to action of the beta home: one email field and one button. Styles: `.home-beta-*` in site.css. */
export function BetaForm({ locale }: { locale: string }) {
  const [state, action, pending] = useActionState(joinBeta, { status: 'idle' } as BetaState);
  const joined = state.status === 'joined';

  return (
    <form action={action} className="home-beta" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="home-beta-trap" />
      <div className="home-beta-row">
        <label htmlFor="beta-email" className="sr-only">
          Email
        </label>
        <input
          id="beta-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@email.com"
          disabled={joined}
          aria-invalid={state.status === 'invalid' || undefined}
          aria-describedby="beta-status"
          className="home-beta-input"
        />
        <button type="submit" disabled={pending || joined} className="home-beta-button">
          {joined ? 'Joined' : pending ? 'Joining…' : 'Join the beta'}
        </button>
      </div>
      {/* Always rendered with a fixed height, so the message never moves the card below. */}
      <p id="beta-status" role="status" className="home-beta-status font-mono">
        {state.status === 'idle' ? '' : MESSAGES[state.status]}
      </p>
    </form>
  );
}
