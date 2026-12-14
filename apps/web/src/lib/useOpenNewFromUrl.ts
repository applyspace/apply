'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

/**
 * Opens a page's "New" form when the URL carries `?new=1` (the sidebar's +), also when
 * the page is already open, then drops the parameter so a reload does not open it again.
 */
export function useOpenNewFromUrl(open: () => void) {
  const params = useSearchParams();
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  });
  const wantsNew = params.get('new') === '1';
  useEffect(() => {
    if (!wantsNew) return;
    openRef.current();
    const url = new URL(window.location.href);
    url.searchParams.delete('new');
    window.history.replaceState(null, '', url);
  }, [wantsNew]);
}
