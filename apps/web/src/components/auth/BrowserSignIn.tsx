'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CenteredAuth } from '@/components/auth/CenteredAuth';
import { JoinAlphaNote } from '@/components/auth/JoinAlphaNote';
import { GoogleIcon } from '@/components/icons/GoogleIcon';
import { LinkedInIcon } from '@/components/icons/LinkedInIcon';
import { useLocale } from '@/components/providers/Providers';
import { Button } from '@/components/ui/button';
import { desktopAuthBridge } from '@/lib/desktop';
import { authorizeUrl, isValidChallenge, requestEmailLink, type BrowserProvider } from '@/lib/desktop-signin';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, isSupabaseConfigured } from '@/lib/supabase/env';

const OUTLINE =
  'h-11 w-full rounded-full border border-stone-200 bg-white text-sm font-semibold text-foreground hover:bg-stone-50';

/**
 * Browser half of the Mac app sign-in (`/auth/desktop/sign-in?challenge=...`, opened by the app).
 * Google, LinkedIn or email, each bound to the app's PKCE challenge; the browser then asks to open Apply.
 */
export function BrowserSignIn() {
  const { t } = useLocale();
  const challenge = useSearchParams().get('challenge');
  const [email, setEmail] = useState('');
  const [emailState, setEmailState] = useState<'idle' | 'sending' | 'sent' | 'error' | 'no-account'>('idle');

  if (!isValidChallenge(challenge) || !isSupabaseConfigured) {
    return (
      <CenteredAuth title={t.auth.desktopTitle} subtitle={t.auth.browserInvalid}>
        {null}
      </CenteredAuth>
    );
  }

  const go = (provider: BrowserProvider) => {
    window.location.assign(authorizeUrl(SUPABASE_URL, provider, challenge, desktopAuthBridge(window.location.origin)));
  };

  async function sendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!challenge) return;
    setEmailState('sending');
    try {
      const res = await requestEmailLink({
        fetch: window.fetch.bind(window),
        supabaseUrl: SUPABASE_URL,
        publishableKey: SUPABASE_PUBLISHABLE_KEY,
        email: email.trim(),
        challenge,
        redirectTo: desktopAuthBridge(window.location.origin),
      });
      setEmailState(res.ok ? 'sent' : res.noAccount ? 'no-account' : 'error');
    } catch {
      setEmailState('error');
    }
  }

  return (
    <CenteredAuth title={t.auth.desktopTitle} subtitle={t.auth.desktopSubtitle}>
      <Button variant="outline" className={OUTLINE} onClick={() => go('google')}>
        <GoogleIcon className="size-4 shrink-0" />
        {t.auth.signInWithGoogle}
      </Button>
      <Button variant="outline" className={OUTLINE} onClick={() => go('linkedin_oidc')}>
        <LinkedInIcon className="size-4 shrink-0 text-[#0A66C2]" />
        {t.auth.signInWith}
      </Button>

      <div className="my-1 flex items-center gap-3 text-[11px] font-medium text-stone-500">
        <span className="h-px flex-1 bg-stone-200" />
        {t.auth.or}
        <span className="h-px flex-1 bg-stone-200" />
      </div>

      {emailState === 'sent' ? (
        <p role="status" className="rounded-2xl bg-wash-mint px-4 py-3 text-sm text-foreground">
          {t.auth.browserEmailSent}
        </p>
      ) : (
        <form className="flex flex-col gap-2.5" onSubmit={sendEmail}>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.auth.emailPlaceholder}
            autoComplete="email"
            className="h-11 w-full rounded-full border border-stone-200 bg-white px-4 text-sm outline-none transition-shadow placeholder:text-stone-400 focus:border-stone-400 focus:ring-3 focus:ring-stone-200"
          />
          <Button
            type="submit"
            disabled={emailState === 'sending'}
            className="h-11 w-full rounded-full font-semibold hover:bg-(--button-primary-hover)"
          >
            {t.auth.continueWithEmail}
          </Button>
          {emailState === 'error' && (
            <p role="alert" className="text-xs text-destructive">
              {t.auth.browserEmailError}
            </p>
          )}
        </form>
      )}
      <JoinAlphaNote refused={emailState === 'no-account'} />
    </CenteredAuth>
  );
}
