'use client';

import { useSyncExternalStore } from 'react';
import { useLocale } from '@/components/providers/Providers';
import { useSettingsModal } from '@/components/settings/SettingsModalProvider';
import { BoardLogos } from '@/components/connections/BoardLogos';
import { countConnected } from '@/components/connections/boards';
import { useDeviceBoardStatuses } from '@/components/connections/connectBoard';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const DISMISS_KEY = 'apply:connect-boards-later';
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const readDismissed = () => window.localStorage.getItem(DISMISS_KEY) === '1';

/**
 * Asks the user to connect their job boards, right after onboarding (the board step left onboarding on 8 Dec 2026).
 * Home: can be put off with "Later" (remembered on this device). Offers: shown in place of the empty list, no "Later".
 * Hidden once one board is connected.
 */
export function ConnectBoardsCard({ connected, variant }: { connected: number; variant: 'home' | 'offers' }) {
  const { t } = useLocale();
  const c = t.connectBoards;
  const { openSettings } = useSettingsModal();
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => false);
  // Boards connected in the Mac app count too (their sessions live on the device, not on the server).
  const onDevice = countConnected(useDeviceBoardStatuses());

  if (connected + onDevice > 0 || (variant === 'home' && dismissed)) return null;

  const later = () => {
    window.localStorage.setItem(DISMISS_KEY, '1');
    listeners.forEach((l) => l());
  };

  return (
    <section
      className={cn(
        'flex flex-col gap-4 rounded-2xl bg-muted p-5',
        variant === 'offers' && 'mx-auto max-w-xl items-center px-8 py-10 text-center',
      )}
    >
      <BoardLogos />
      <div>
        <h2 className="text-sm font-medium text-foreground">{variant === 'offers' ? c.offersTitle : c.title}</h2>
        <p className="mt-1 max-w-[34rem] text-sm text-muted-foreground">{variant === 'offers' ? c.offersBody : c.body}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => openSettings('connectors')}>{c.connect}</Button>
        {variant === 'home' && (
          <Button variant="outline" onClick={later}>
            {c.later}
          </Button>
        )}
      </div>
    </section>
  );
}
