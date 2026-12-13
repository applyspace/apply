import assert from 'node:assert/strict';
import { test } from 'node:test';
import { posthogRoute } from './posthogHost.ts';

test('routes PostHog Cloud EU through /ingest', () => {
  const r = posthogRoute('https://eu.i.posthog.com');
  assert.equal(r.apiHost, '/ingest');
  assert.equal(r.uiHost, 'https://eu.posthog.com');
  assert.deepEqual(
    r.rewrites.map((x) => x.destination),
    ['https://eu-assets.i.posthog.com/static/:path*', 'https://eu.i.posthog.com/:path*'],
  );
});

test('routes PostHog Cloud US through /ingest', () => {
  assert.equal(posthogRoute('https://us.i.posthog.com/').uiHost, 'https://us.posthog.com');
});

test('keeps any other host as is, with no rewrite', () => {
  assert.deepEqual(posthogRoute('https://ph.example.com/'), { apiHost: 'https://ph.example.com', rewrites: [] });
  assert.deepEqual(posthogRoute(undefined), { apiHost: '', rewrites: [] });
});
