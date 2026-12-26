'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { saveBoardOffer } from '@/app/(app)/(auth)/offers/actions';
import { analytics } from '@/lib/analytics';
import { getDesktopBridge } from '@/lib/desktop';

/**
 * Saves the offers the user keeps while searching on a job board in Apply for Mac, and answers the click in
 * the board's window. Renders nothing, and does nothing outside the Mac app.
 */
export function BoardOfferInbox() {
  const router = useRouter();

  useEffect(() => {
    const bridge = getDesktopBridge();
    if (!bridge?.takeBoardOffers || !bridge.onBoardOffer) return;

    const take = async () => {
      const offers = await bridge.takeBoardOffers!().catch(() => []);
      for (const offer of offers) {
        const result = await saveBoardOffer(offer).catch(() => ({ ok: false as const }));
        void bridge.reportBoardOffer?.(offer.board, offer.id, result.ok).catch(() => {});
        if (!result.ok) continue;
        analytics.capture('board_offer_saved', { platform: offer.board, is_new: result.isNew });
        router.refresh();
      }
    };
    const stop = bridge.onBoardOffer(() => void take());
    void take();
    return stop;
  }, [router]);

  return null;
}
