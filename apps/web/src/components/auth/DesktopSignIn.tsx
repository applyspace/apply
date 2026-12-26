'use client';

import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { LoaderIcon } from '@hugeicons/core-free-icons';
import { CenteredAuth } from '@/components/auth/CenteredAuth';
import { JoinAlphaNote } from '@/components/auth/JoinAlphaNote';
import { useLocale } from '@/components/providers/Providers';
import { Button } from '@/components/ui/button';
import { analytics } from '@/lib/analytics';
import { desktopAuthBridge, type DesktopBridge } from '@/lib/desktop';
import { browserSignInUrl, challengeFromAuthorizeUrl } from '@/lib/desktop-signin';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/env';

/**
 * The Mac app's sign-in screen: one "Continue in browser" button.
 * It starts a PKCE flow here (the verifier stays in the app), then opens the browser page where the user
 * picks Google, LinkedIn or email (`/auth/desktop/sign-in`, see lib/desktop-signin.ts). The browser
 * asks to open Apply, `DesktopAuthBridge` exchanges the code and the app lands on Home.
 */
export function DesktopSignIn({ desktop }: { desktop: DesktopBridge }) {
  const { t } = useLocale();
  const [state, setState] = useState<'idle' | 'opening' | 'waiting' | 'error'>('idle');
  const [browserUrl, setBrowserUrl] = useState<string | null>(null);

  async function start() {
    setState('opening');
    analytics.capture('sign_in_started', { provider: 'browser' });
    await desktop.resetAuth?.();
    desktop.reportAuth?.({ stage: 'sign-in-start' });
    // The provider here only serves to mint the flow: the browser page picks the real one.
    const { data, error } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: desktopAuthBridge(window.location.origin), skipBrowserRedirect: true },
    });
    const challenge = !error && data?.url ? challengeFromAuthorizeUrl(data.url) : null;
    if (!challenge) {
      setState('error');
      return;
    }
    const url = browserSignInUrl(window.location.origin, challenge);
    try {
      await desktop.openExternal(url);
    } catch {
      desktop.reportAuth?.({ stage: 'open-browser-failed' });
      setState('error');
      return;
    }
    setBrowserUrl(url);
    setState('waiting');
  }

  const openInBrowser = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    void desktop.openExternal(`${window.location.origin}${path}`);
  };

  return (
    <CenteredAuth
      title={t.auth.desktopTitle}
      subtitle={t.auth.desktopSubtitle}
      footer={
        <>
          {t.auth.legalAgree}{' '}
          <a href="/terms" onClick={openInBrowser('/terms')} className="underline underline-offset-2 hover:text-foreground">
            {t.auth.terms}
          </a>{' '}
          {t.auth.and}{' '}
          <a href="/privacy" onClick={openInBrowser('/privacy')} className="underline underline-offset-2 hover:text-foreground">
            {t.auth.privacyPolicy}
          </a>
          .
        </>
      }
    >
      <Button
        size="lg"
        className="h-11 w-full rounded-full font-semibold hover:bg-(--button-primary-hover)"
        disabled={!isSupabaseConfigured || state === 'opening'}
        onClick={start}
      >
        {state === 'opening' && <HugeiconsIcon icon={LoaderIcon} size={16} className="animate-spin" />}
        {t.auth.continueInBrowser}
      </Button>

      <JoinAlphaNote onOpen={openInBrowser('/#alpha')} />

      {state === 'waiting' && (
        <p role="status" className="text-sm text-(--ink-soft)">
          {t.auth.desktopWaiting}{' '}
          {browserUrl && (
            <button
              type="button"
              className="font-medium text-foreground underline underline-offset-2"
              onClick={() => void desktop.openExternal(browserUrl)}
            >
              {t.auth.desktopReopen}
            </button>
          )}
        </p>
      )}
      {state === 'error' && (
        <p role="alert" className="text-sm text-destructive">
          {t.auth.signInError}
        </p>
      )}
    </CenteredAuth>
  );
}
