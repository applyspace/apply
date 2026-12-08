'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Website cookie consent and analytics, out of the first load (SiteAnalyticsLoader fetches this island when the
 * browser is idle, or when "Cookie settings" is pressed). It shows a non-modal card at the bottom centre while no
 * choice is stored. posthog-js is fetched only after the visitor accepts (or already accepted analytics in the app), and
 * only page views and CTA clicks are sent (no autocapture, no session replay, no surveys). The website's choice is
 * stored apart from the app's, because the app consent also covers identification by email: accepting here does
 * not opt in the app. A "no" given in the app is respected here. Dismissing the banner (Esc) is not a choice: it
 * opens again on the next page load.
 */

const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ?? '';
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? '';
const SITE_KEY = 'applyspace:site-analytics';
const APP_KEY = `__ph_opt_in_out_${TOKEN}`;
const YES = ['1', 'true', 'yes', 'granted'];
const NO = ['0', 'false', 'no', 'denied'];

type Status = 'off' | 'pending' | 'granted' | 'denied';
export type ConsentLabels = { title: string; body: string; accept: string; decline: string; policy: string; policyHref: string };

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key)?.replace(/"/g, '') ?? null;
  } catch {
    return null;
  }
}

function storedStatus(): Status {
  if (!TOKEN || !HOST || window.location.hostname.toLowerCase().startsWith('demo.')) return 'off';
  const app = read(APP_KEY);
  if (app && NO.includes(app)) return 'denied';
  const site = read(SITE_KEY);
  if (site && YES.includes(site)) return 'granted';
  if (site && NO.includes(site)) return 'denied';
  if (app && YES.includes(app)) return 'granted';
  return 'pending';
}

type PostHog = typeof import('posthog-js').default;
let client: Promise<PostHog> | null = null;
/** Events leave the page only while this is true (a later "Reject all" stops them without reloading). */
let allowed = false;

/** Loads and initialises posthog-js once. */
function loadPostHog(): Promise<PostHog> {
  client ??= import('posthog-js').then(({ default: posthog }) => {
    if (!posthog.__loaded) {
      posthog.init(TOKEN, {
        api_host: HOST,
        defaults: '2026-05-30',
        capture_pageview: 'history_change',
        capture_pageleave: false,
        autocapture: false,
        capture_dead_clicks: false,
        capture_exceptions: false,
        capture_performance: false,
        enable_heatmaps: false,
        disable_session_recording: true,
        disable_surveys: true,
        disable_external_dependency_loading: true,
        before_send: (event) => (allowed ? event : null),
      });
    }
    return posthog;
  });
  return client;
}

/** CTA clicks: buttons with `data-cta`, and every link into the app (they carry `utm_source=website`). */
function ctaOf(target: EventTarget | null): { placement: string; href: string } | null {
  const a = (target as Element | null)?.closest?.('a[data-cta], a[href*="utm_source=website"]');
  if (!(a instanceof HTMLAnchorElement)) return null;
  const url = new URL(a.href, window.location.href);
  const placement = a.dataset.cta || url.searchParams.get('utm_content') || 'unknown';
  return { placement, href: url.origin === window.location.origin ? url.pathname + url.hash : url.origin };
}

/** `reopen` grows each time "Cookie settings" is pressed. */
export function SiteAnalytics({ labels, reopen }: { labels: ConsentLabels; reopen: number }) {
  const [status, setStatus] = useState<Status>('off');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const s = storedStatus();
    setStatus(s); // eslint-disable-line react-hooks/set-state-in-effect -- reads localStorage once, after hydration
    if (s === 'pending') setOpen(true);
  }, []);

  useEffect(() => {
    if (reopen > 0) setOpen(true); // eslint-disable-line react-hooks/set-state-in-effect -- an outside request to open
  }, [reopen]);

  useEffect(() => {
    allowed = status === 'granted';
    if (status !== 'granted') return;
    let alive = true;
    loadPostHog().catch(() => undefined);
    const onClick = (e: MouseEvent) => {
      const cta = ctaOf(e.target);
      if (!cta) return;
      void loadPostHog().then((ph) => alive && ph.capture('website_cta_clicked', { placement: cta.placement, target: cta.href }));
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => {
      alive = false;
      document.removeEventListener('click', onClick, { capture: true });
    };
  }, [status]);

  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);

  const choose = (accepted: boolean) => {
    try {
      window.localStorage.setItem(SITE_KEY, accepted ? 'granted' : 'denied');
    } catch {
      // Storage blocked: the choice lasts for this page only.
      setStatus(accepted && TOKEN && HOST ? 'granted' : 'denied');
      setOpen(false);
      return;
    }
    setStatus(storedStatus());
    setOpen(false);
  };

  if (!open) return null;

  // Layout and sizes from the founder's banner on playboardgamesonline.app (6 Dec 2026), in the site's light palette.
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4 pb-4 sm:px-6 sm:pb-6">
      <section
        ref={ref}
        tabIndex={-1}
        role="region"
        aria-labelledby="cookie-title"
        aria-describedby="cookie-body"
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        className="site-banner pointer-events-auto relative mx-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-[31px] bg-white text-stone-950 shadow-[0_0_0_1px_rgb(44_13_41/0.08),0_8px_24px_-6px_rgb(44_13_41/0.18)] outline-none"
      >
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4 sm:gap-4 sm:p-5 lg:flex-row lg:items-center lg:gap-8 lg:p-6">
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
            <h2 id="cookie-title" className="text-base text-stone-950">
              {labels.title}
            </h2>
            <p id="cookie-body" className="text-sm text-stone-600">
              {labels.body}{' '}
              <a href={labels.policyHref} className="text-stone-950 underline underline-offset-4 hover:no-underline">
                {labels.policy}
              </a>
              .
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 lg:w-max lg:shrink-0">
            <button type="button" onClick={() => choose(false)} className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl bg-stone-100 px-4 text-sm text-stone-950 transition-colors hover:bg-stone-200 active:translate-y-px">
              {labels.decline}
            </button>
            <button type="button" onClick={() => choose(true)} className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl bg-stone-950 px-4 text-sm text-white transition-colors hover:bg-stone-800 active:translate-y-px">
              {labels.accept}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
