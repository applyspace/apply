import assert from 'node:assert/strict';
import { test } from 'node:test';
import { siteRoute } from './site-routing.ts';

test('signed-out visitors get the website on / and the marketing pages, no login redirect', () => {
  assert.deepEqual(siteRoute('/', false), { kind: 'site', rewrite: '/site/en' });
  assert.deepEqual(siteRoute('/pricing', false), { kind: 'site', rewrite: '/site/en/pricing' });
  assert.deepEqual(siteRoute('/guides/how-to-track', false), { kind: 'site', rewrite: '/site/en/guides/how-to-track' });
  assert.deepEqual(siteRoute('/product', false), { kind: 'site', rewrite: '/site/en/product' });
});

test('the three product areas and the feature list are website pages', () => {
  for (const p of ['/product/find', '/product/track', '/features', '/releases', '/alpha']) {
    assert.deepEqual(siteRoute(p, false), { kind: 'site', rewrite: `/site/en${p}` }, p);
    assert.deepEqual(siteRoute(p, true), { kind: 'redirect', to: '/' }, p);
  }
});

test('signed-in users never see the website: / is the app, marketing pages go home', () => {
  assert.deepEqual(siteRoute('/', true), { kind: 'app' });
  assert.deepEqual(siteRoute('/pricing', true), { kind: 'redirect', to: '/' });
  assert.deepEqual(siteRoute('/releases', true), { kind: 'redirect', to: '/' });
  assert.deepEqual(siteRoute('/site/en/pricing', true), { kind: 'redirect', to: '/' });
});

test('one public URL per page: internal and default-locale URLs redirect', () => {
  assert.deepEqual(siteRoute('/site/en/pricing', false), { kind: 'redirect', to: '/pricing' });
  assert.deepEqual(siteRoute('/site/en/search', false), { kind: 'redirect', to: '/search' });
  assert.deepEqual(siteRoute('/site', false), { kind: 'redirect', to: '/' });
  assert.deepEqual(siteRoute('/en/pricing', false), { kind: 'redirect', to: '/pricing' });
  assert.deepEqual(siteRoute('/en/features', false), { kind: 'redirect', to: '/features' });
  assert.deepEqual(siteRoute('/en', false), { kind: 'redirect', to: '/' });
});

test('SEO files and the CMS webhook are public for everyone', () => {
  for (const p of ['/sitemap.xml', '/robots.txt', '/og', '/api/revalidate']) {
    assert.deepEqual(siteRoute(p, false), { kind: 'public' }, p);
    assert.deepEqual(siteRoute(p, true), { kind: 'public' }, p);
  }
});

test('app paths stay in the app', () => {
  for (const p of ['/login', '/auth/callback', '/offers', '/applications', '/settings', '/api/settings', '/onboarding', '/_next/data/x.json']) {
    assert.deepEqual(siteRoute(p, false), { kind: 'app' }, p);
    assert.deepEqual(siteRoute(p, true), { kind: 'app' }, p);
  }
});

test('unknown paths: the website 404 when signed out, the app when signed in', () => {
  for (const p of ['/productivity', '/pricings', '/searching', '/processes', '/featured', '/search', '/resources', '/whats-new']) {
    assert.deepEqual(siteRoute(p, false), { kind: 'site', rewrite: `/site/en${p}` }, p);
    assert.deepEqual(siteRoute(p, true), { kind: 'app' }, p);
  }
});

test('desktop build: no website at all', () => {
  assert.deepEqual(siteRoute('/', false, false), { kind: 'app' });
  assert.deepEqual(siteRoute('/pricing', false, false), { kind: 'app' });
});
