'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DESKTOP_DOWNLOAD_URL } from '@/site/lib/env';
import { cn } from '@/site/lib/cn';

/**
 * "Download for macOS" (founder, 8 Dec 2026). While no build is published (NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL empty), a
 * click shows a small "Coming soon" pill under the button that fades out after a few seconds. The pill is absolutely
 * placed, so nothing around it moves. Once the URL is set, the button is a plain download link.
 */
export function DownloadButton({ className, cta, children, align = 'center' }: { className?: string; cta: string; children: ReactNode; align?: 'center' | 'start' }) {
  const [shown, setShown] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (DESKTOP_DOWNLOAD_URL)
    return (
      <a href={DESKTOP_DOWNLOAD_URL} data-cta={cta} data-cta-kind="download" className={className}>
        {children}
      </a>
    );

  const onClick = () => {
    setShown(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShown(false), 2800);
  };

  return (
    <span className="relative inline-flex">
      <button type="button" data-cta={cta} data-cta-kind="download" className={className} onClick={onClick} aria-describedby={`${cta}-soon`}>
        {children}
      </button>
      <span className={cn('pointer-events-none absolute inset-x-0 top-[calc(100%+10px)] flex', align === 'center' ? 'justify-center' : 'justify-start')}>
        <span id={`${cta}-soon`} className={cn('download-soon whitespace-nowrap', shown && 'is-shown')}>
          Coming soon
        </span>
      </span>
    </span>
  );
}
