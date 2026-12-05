'use server';

import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';

export type BetaState = { status: 'idle' | 'joined' | 'invalid' | 'error' };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Join the beta: one email in `public.beta_signups` (insert-only for visitors, see the migration). A second sign-up
 * with the same email is a success too, so the form never tells whether an address is already on the list.
 */
export async function joinBeta(_prev: BetaState, form: FormData): Promise<BetaState> {
  // Honeypot: real visitors never fill this hidden field.
  if (String(form.get('company') ?? '')) return { status: 'joined' };

  const email = String(form.get('email') ?? '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return { status: 'invalid' };

  if (!isSupabaseConfigured) return { status: 'error' };

  const locale = String(form.get('locale') ?? 'en').slice(0, 8);
  const supabase = await createClient();
  const { error } = await supabase.from('beta_signups').insert({ email, locale, source: 'home' });
  if (error && error.code !== '23505') return { status: 'error' };
  return { status: 'joined' };
}
