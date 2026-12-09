/**
 * Where posthog-js sends events. For PostHog Cloud (EU or US), events go through `/ingest` on our own origin
 * (rewritten to PostHog in next.config.ts), so privacy extensions that block posthog.com do not drop them. Any other
 * host (a custom proxy, a self-hosted instance) is used as is.
 */
export const POSTHOG_PROXY_PATH = '/ingest';

const CLOUD = /^https:\/\/(eu|us)\.i\.posthog\.com\/?$/;

export type PostHogRoute = {
  /** `api_host` for posthog-js. */
  apiHost: string;
  /** `ui_host` for posthog-js (links to the PostHog app, toolbar). */
  uiHost?: string;
  /** Rewrites for next.config.ts: our path to PostHog. Empty when the host is not PostHog Cloud. */
  rewrites: { source: string; destination: string }[];
};

export function posthogRoute(host: string | undefined): PostHogRoute {
  const clean = (host ?? '').trim();
  const match = CLOUD.exec(clean);
  if (!match) return { apiHost: clean.replace(/\/+$/, ''), rewrites: [] };
  const region = match[1];
  return {
    apiHost: POSTHOG_PROXY_PATH,
    uiHost: `https://${region}.posthog.com`,
    rewrites: [
      { source: `${POSTHOG_PROXY_PATH}/static/:path*`, destination: `https://${region}-assets.i.posthog.com/static/:path*` },
      { source: `${POSTHOG_PROXY_PATH}/:path*`, destination: `https://${region}.i.posthog.com/:path*` },
    ],
  };
}
