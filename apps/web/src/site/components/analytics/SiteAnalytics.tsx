'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { posthogRoute } from '@/lib/posthogHost';
import { DESKTOP_DOWNLOAD_URL } from '@/site/lib/env';
import { SITE_TRACK_EVENT, type SiteTrackDetail } from '@/site/lib/track';

/**
 * Website cookie consent and analytics, out of the first load (SiteAnalyticsLoader fetches this island when the
 * browser is idle, or when "Cookie settings" is pressed). It shows a non-modal card at the bottom centre while no
 * choice is stored. posthog-js is fetched only after the visitor accepts, and
 * page views (with time on page and scroll depth, sent on leave), sections seen, CTA clicks, a few named interactions
 * (`track()` in site/lib/track.ts), heatmaps and session replay (every input masked) are sent: no autocapture, no
 * surveys. Events go through our own origin (`/ingest`, see lib/posthogHost.ts). The recorder is bundled and fetched
 * with posthog-js, so no script is loaded from PostHog. The website's choice is
 * stored apart from the app's, because the app consent also covers identification by email: accepting here does
 * not opt in the app. A "no" given in the app is respected here. Dismissing the banner (Esc) is not a choice: it
 * opens again on the next page load.
 */

const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ?? '';
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? '';
// v2: the consent now also covers heatmaps and session replay, so a choice made before is asked again.
const SITE_KEY = 'applyspace:site-analytics:v2';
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
  // A "yes" in the app does not cover website recordings: the website asks on its own.
  return 'pending';
}

type PostHog = typeof import('posthog-js').default;
let client: Promise<PostHog> | null = null;
/** Events leave the page only while this is true (a later "Reject all" stops them without reloading). */
let allowed = false;

/** Loads and initialises posthog-js once. */
function loadPostHog(): Promise<PostHog> {
  // The recorder registers itself for posthog-js; loaded alongside it, only after consent.
  client ??= Promise.all([import('posthog-js'), import('posthog-js/dist/lazy-recorder')]).then(([{ default: posthog }]) => {
    if (!posthog.__loaded) {
      const route = posthogRoute(HOST);
      posthog.init(TOKEN, {
        api_host: route.apiHost,
        ui_host: route.uiHost,
        defaults: '2026-05-30',
        capture_pageview: 'history_change',
        // Time on page, bounce rate and scroll depth in Web analytics come from the page leave event.
        capture_pageleave: true,
        autocapture: false,
        capture_dead_clicks: false,
        capture_exceptions: false,
        capture_performance: false,
        // Click and scroll maps (Toolbar > Heatmaps), and session replay. Replay also needs "Record user sessions" on
        // in the PostHog project settings.
        enable_heatmaps: true,
        disable_session_recording: false,
        session_recording: { maskAllInputs: true },
        disable_surveys: true,
        disable_external_dependency_loading: true,
        before_send: (event) => (allowed ? event : null),
      });
    }
    return posthog;
  });
  return client;
}

type CtaKind = 'download' | 'app' | 'page' | 'external';

/**
 * CTA clicks: links and buttons with `data-cta`, and every link into the app (they carry `utm_source=website`).
 * `kind` says where it leads; a download click while no build is published shows "Coming soon" and is still counted
 * (`download_available: false`), as a measure of demand.
 */
function ctaOf(target: EventTarget | null): Record<string, string | boolean> | null {
  const el = (target as Element | null)?.closest?.('a[data-cta], button[data-cta], a[href*="utm_source=website"]');
  if (!(el instanceof HTMLElement)) return null;
  const href = el instanceof HTMLAnchorElement ? el.href : '';
  const url = href ? new URL(href, window.location.href) : null;
  const placement = el.dataset.cta || url?.searchParams.get('utm_content') || 'unknown';
  let kind: CtaKind;
  if (el.dataset.ctaKind === 'download') kind = 'download';
  else if (url?.searchParams.get('utm_source') === 'website') kind = 'app';
  else kind = url && url.origin !== window.location.origin ? 'external' : 'page';
  const props: Record<string, string | boolean> = {
    placement,
    kind,
    target: !url ? '' : url.origin === window.location.origin ? url.pathname + url.hash : url.origin,
  };
  if (kind === 'download') props.download_available = Boolean(DESKTOP_DOWNLOAD_URL);
  return props;
}

/** Name of a page section: its id, or the id of its title without `-title` (`home-title` -> `home`). */
function sectionName(el: Element): string | null {
  const name = el.id || el.getAttribute('aria-labelledby')?.replace(/-title$/, '');
  return name || null;
}

/** `reopen` grows each time "Cookie settings" is pressed. */
export function SiteAnalytics({ labels, reopen }: { labels: ConsentLabels; reopen: number }) {
  const [status, setStatus] = useState<Status>('off');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();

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
    const send = (event: string, properties: Record<string, unknown>) =>
      void loadPostHog().then((ph) => alive && ph.capture(event, properties));
    const onClick = (e: MouseEvent) => {
      const cta = ctaOf(e.target);
      if (cta) send('website_cta_clicked', cta);
    };
    const onTrack = (e: Event) => {
      const { event, properties } = (e as CustomEvent<SiteTrackDetail>).detail;
      send(event, properties);
    };
    document.addEventListener('click', onClick, { capture: true });
    window.addEventListener(SITE_TRACK_EVENT, onTrack);
    return () => {
      alive = false;
      document.removeEventListener('click', onClick, { capture: true });
      window.removeEventListener(SITE_TRACK_EVENT, onTrack);
    };
  }, [status]);

  // Sections seen, once per page view: a section counts when its top reaches the upper 60% of the screen.
  useEffect(() => {
    if (status !== 'granted' || typeof IntersectionObserver === 'undefined') return;
    let alive = true;
    const sections = [...document.querySelectorAll('main section[id], main section[aria-labelledby]')];
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const name = sectionName(entry.target);
          observer.unobserve(entry.target);
          if (!name || seen.has(name)) continue;
          seen.add(name);
          const index = sections.indexOf(entry.target) + 1;
          void loadPostHog().then((ph) => alive && ph.capture('website_section_viewed', { section: name, section_index: index, sections_count: sections.length }));
        }
      },
      { rootMargin: '0px 0px -40% 0px' },
    );
    sections.forEach((s) => observer.observe(s));
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [status, pathname]);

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
