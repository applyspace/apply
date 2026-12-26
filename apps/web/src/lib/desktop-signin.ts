/**
 * Mac app sign-in through the browser.
 *
 * The app starts a PKCE flow, so the verifier stays in the app's own storage, and opens the browser on
 * `/auth/desktop/sign-in?challenge=...` with only the public code challenge. There the user picks Google,
 * LinkedIn or email; each one goes to Supabase with that challenge and comes back through
 * `/auth/desktop` -> `applyspace://auth/callback?code=...`, and the app exchanges the code with its verifier.
 * The browser never gets a session of its own, and nobody else can finish the flow without the verifier.
 * Pure helpers, unit-tested.
 */

/** A base64url SHA-256 PKCE challenge (43 chars), with some room. */
const CHALLENGE_PATTERN = /^[A-Za-z0-9_-]{43,128}$/;

export type BrowserProvider = 'google' | 'linkedin_oidc';

export function isValidChallenge(value: string | null | undefined): value is string {
  return typeof value === 'string' && CHALLENGE_PATTERN.test(value);
}

/** The S256 code challenge of an authorize URL made by supabase-js, or null. */
export function challengeFromAuthorizeUrl(url: string): string | null {
  let params: URLSearchParams;
  try {
    params = new URL(url).searchParams;
  } catch {
    return null;
  }
  const challenge = params.get('code_challenge');
  const method = params.get('code_challenge_method')?.toLowerCase();
  return method === 's256' && isValidChallenge(challenge) ? challenge : null;
}

/** The browser page the app opens. */
export function browserSignInUrl(origin: string, challenge: string): string {
  return `${origin}/auth/desktop/sign-in?challenge=${encodeURIComponent(challenge)}`;
}

/** Supabase authorize URL for a provider, bound to the app's challenge. Built here, never taken from a query. */
export function authorizeUrl(supabaseUrl: string, provider: BrowserProvider, challenge: string, redirectTo: string): string {
  const params = new URLSearchParams({
    provider,
    redirect_to: redirectTo,
    code_challenge: challenge,
    code_challenge_method: 's256',
  });
  return `${supabaseUrl}/auth/v1/authorize?${params.toString()}`;
}

/**
 * True when Supabase refused a sign-in because the person has no account and new ones are closed: `signup_disabled`
 * comes back from Google and LinkedIn (in the return URL), `otp_disabled` from the email link.
 */
export function isNoAccountError(code: string | null | undefined): boolean {
  return code === 'signup_disabled' || code === 'otp_disabled';
}

/** Sends the email link, bound to the app's challenge (same request supabase-js makes for signInWithOtp). */
export async function requestEmailLink(opts: {
  fetch: typeof fetch;
  supabaseUrl: string;
  publishableKey: string;
  email: string;
  challenge: string;
  redirectTo: string;
}): Promise<{ ok: boolean; status: number; noAccount: boolean }> {
  const res = await opts.fetch(`${opts.supabaseUrl}/auth/v1/otp?redirect_to=${encodeURIComponent(opts.redirectTo)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: opts.publishableKey,
      Authorization: `Bearer ${opts.publishableKey}`,
    },
    body: JSON.stringify({
      email: opts.email,
      // Accounts are by invitation: the link is for existing accounts only.
      create_user: false,
      code_challenge: opts.challenge,
      code_challenge_method: 's256',
    }),
  });
  if (res.ok) return { ok: true, status: res.status, noAccount: false };
  const body = (await res.json().catch(() => null)) as { error_code?: string } | null;
  return { ok: false, status: res.status, noAccount: isNoAccountError(body?.error_code) };
}
