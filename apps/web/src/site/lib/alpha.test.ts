import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isEmail, joinAlpha } from './alpha.ts';

function fakeFetch(status: number, body: unknown) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fn = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { fn, calls };
}

test('the email goes to the Loops form, trimmed and URL-encoded', async () => {
  const { fn, calls } = fakeFetch(200, { success: true });
  assert.equal(await joinAlpha({ fetch: fn, formId: 'form1', email: ' ada+jobs@example.com ' }), 'joined');
  assert.equal(calls[0].url, 'https://app.loops.so/api/newsletter-form/form1');
  const body = new URLSearchParams(String(calls[0].init.body));
  assert.equal(body.get('email'), 'ada+jobs@example.com');
  assert.equal(body.get('userGroup'), 'Alpha');
});

test('a wrong address or a missing form id sends nothing', async () => {
  const { fn, calls } = fakeFetch(200, { success: true });
  assert.equal(await joinAlpha({ fetch: fn, formId: 'form1', email: 'ada@example' }), 'invalid');
  assert.equal(await joinAlpha({ fetch: fn, formId: '', email: 'ada@example.com' }), 'failed');
  assert.equal(calls.length, 0);
});

test('only a confirmed success counts as joined', async () => {
  const send = (status: number, body: unknown) => joinAlpha({ fetch: fakeFetch(status, body).fn, formId: 'f', email: 'ada@example.com' });
  assert.equal(await send(429, {}), 'too-many');
  assert.equal(await send(400, { success: false, message: 'x' }), 'failed');
  assert.equal(await send(200, { success: false }), 'failed');
  const offline = (async () => {
    throw new TypeError('network');
  }) as unknown as typeof fetch;
  assert.equal(await joinAlpha({ fetch: offline, formId: 'f', email: 'ada@example.com' }), 'failed');
});

test('email check', () => {
  for (const ok of ['a@b.co', 'first.last@sub.example.com']) assert.equal(isEmail(ok), true, ok);
  for (const ko of ['', 'a', 'a@b', 'a b@c.co', '@b.co', `${'a'.repeat(260)}@b.co`]) assert.equal(isEmail(ko), false, ko);
});
