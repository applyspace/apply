'use client';

import { useLocale } from '@/components/providers/Providers';

/**
 * Accounts are by invitation for now: the way to the alpha form (/alpha, on the website) for someone without one.
 * `refused` says that a sign-in was just turned down for that reason. `onOpen` replaces the navigation in the Mac app,
 * which opens the page in the browser.
 */
export function JoinAlphaNote({ refused = false, onOpen }: { refused?: boolean; onOpen?: (e: React.MouseEvent) => void }) {
  const { t } = useLocale();
  return (
    <p role={refused ? 'alert' : undefined} className="max-w-sm text-center text-sm text-pretty text-stone-600">
      {refused ? t.auth.noAccountFound : t.auth.noAccountYet}{' '}
      <a href="/alpha" onClick={onOpen} className="font-medium text-stone-950 underline underline-offset-2 hover:no-underline">
        {t.auth.joinAlpha}
      </a>
    </p>
  );
}
