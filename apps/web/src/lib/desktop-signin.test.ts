import assert from 'node:assert/strict';
import { test } from 'node:test';
import { authorizeUrl, browserSignInUrl, challengeFromAuthorizeUrl, isNoAccountError, isValidChallenge, requestEmailLink } from './desktop-signin.ts';

const CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';

test('the challenge is read from the supabase-js authorize URL', () => {
  const url = `https://x.supabase.co/auth/v1/authorize?provider=google&redirect_to=https%3A%2F%2Fapplyspace.app%2Fauth%2Fdesktop&code_challenge=${CHALLENGE}&code_challenge_method=s256&skip_http_redirect=true`;
  assert.equal(challengeFromAuthorizeUrl(url), CHALLENGE);
  assert.equal(challengeFromAuthorizeUrl(url.replace('s256', 'plain')), null);
  assert.equal(challengeFromAuthorizeUrl('not a url'), null);
});

test('only base64url challenges are accepted', () => {
  assert.equal(isValidChallenge(CHALLENGE), true);
  assert.equal(isValidChallenge('short'), false);
  assert.equal(isValidChallenge(`${CHALLENGE}"><script>`), false);
  assert.equal(isValidChallenge(null), false);
});

test('the browser page and the authorize URL carry the challenge', () => {
  assert.equal(browserSignInUrl('https://applyspace.app', CHALLENGE), `https://applyspace.app/auth/desktop/sign-in?challenge=${CHALLENGE}`);
  const url = new URL(authorizeUrl('https://x.supabase.co', 'linkedin_oidc', CHALLENGE, 'https://applyspace.app/auth/desktop'));
  assert.equal(url.origin + url.pathname, 'https://x.supabase.co/auth/v1/authorize');
  assert.equal(url.searchParams.get('provider'), 'linkedin_oidc');
  assert.equal(url.searchParams.get('code_challenge'), CHALLENGE);
  assert.equal(url.searchParams.get('code_challenge_method'), 's256');
  assert.equal(url.searchParams.get('redirect_to'), 'https://applyspace.app/auth/desktop');
});

test('the email link request is bound to the challenge', async () => {
  let seen: { url: string; body: Record<string, unknown> } | null = null;
  const fakeFetch = (async (url: string, init: RequestInit) => {
    seen = { url, body: JSON.parse(String(init.body)) };
    return new Response('{}', { status: 200 });
  }) as unknown as typeof fetch;
  const res = await requestEmailLink({
    fetch: fakeFetch,
    supabaseUrl: 'https://x.supabase.co',
    publishableKey: 'pk',
    email: 'a@b.co',
    challenge: CHALLENGE,
    redirectTo: 'https://applyspace.app/auth/desktop',
  });
  assert.equal(res.ok, true);
  assert.ok(seen);
  const { url, body } = seen as { url: string; body: Record<string, unknown> };
  assert.equal(url, 'https://x.supabase.co/auth/v1/otp?redirect_to=https%3A%2F%2Fapplyspace.app%2Fauth%2Fdesktop');
  assert.deepEqual(body, { email: 'a@b.co', create_user: false, code_challenge: CHALLENGE, code_challenge_method: 's256' });
});

test('an email without an account is told apart from other failures', async () => {
  const ask = (body: string, status: number) =>
    requestEmailLink({
      fetch: (async () => new Response(body, { status })) as unknown as typeof fetch,
      supabaseUrl: 'https://x.supabase.co',
      publishableKey: 'pk',
      email: 'a@b.co',
      challenge: CHALLENGE,
      redirectTo: 'https://applyspace.app/auth/desktop',
    });
  assert.deepEqual(await ask('{"error_code":"otp_disabled"}', 422), { ok: false, status: 422, noAccount: true });
  assert.deepEqual(await ask('{"error_code":"over_email_send_rate_limit"}', 429), { ok: false, status: 429, noAccount: false });
  assert.deepEqual(await ask('oops', 500), { ok: false, status: 500, noAccount: false });
  assert.equal(isNoAccountError('signup_disabled'), true);
  assert.equal(isNoAccountError(null), false);
});
