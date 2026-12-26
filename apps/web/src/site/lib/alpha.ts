/**
 * Alpha sign-up through a Loops form (https://loops.so/docs/forms/custom-form). The browser posts straight to Loops:
 * the form id is public, no API key is involved, and Loops applies its own rate limit and double opt-in.
 */
/** Id of the hero's field: `/#alpha` opens the home page with the cursor in it. */
export const ALPHA_ANCHOR = 'alpha';

export type JoinResult = 'joined' | 'invalid' | 'too-many' | 'failed';

/** Saved on the Loops contact, to filter the alpha list. */
const USER_GROUP = 'Alpha';
const SOURCE = 'Website alpha form';

/** Loops checks the address too: this only catches typos before the request. */
export function isEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

export async function joinAlpha(opts: { fetch: typeof fetch; formId: string; email: string }): Promise<JoinResult> {
  const email = opts.email.trim();
  if (!isEmail(email)) return 'invalid';
  if (!opts.formId) return 'failed';
  try {
    const res = await opts.fetch(`https://app.loops.so/api/newsletter-form/${encodeURIComponent(opts.formId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ email, userGroup: USER_GROUP, source: SOURCE }).toString(),
    });
    if (res.status === 429) return 'too-many';
    if (!res.ok) return 'failed';
    const data = (await res.json()) as { success?: boolean };
    return data.success === true ? 'joined' : 'failed';
  } catch {
    return 'failed';
  }
}
