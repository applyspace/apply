'use server';

import { revalidatePath } from 'next/cache';
import { INTERVIEW_STAGE_VALUES } from '@apply/core/records';
import { getSupabaseScope } from '@/lib/supabase/scope';
import { UUID_RE } from '@/lib/supabase/rows';

export interface NewInterviewInput {
  applicationId: string;
  stage: string;
  /** ISO date-time, or empty when not scheduled yet. */
  scheduledAt: string;
  notes: string;
}

export type CreateInterviewResult = { ok: true } | { ok: false; message: string };

/**
 * Adds an interview to one of the user's applications. Ownership is enforced by
 * Row Level Security and by the (application_id, user_id) foreign key.
 */
export async function createInterview(input: NewInterviewInput): Promise<CreateInterviewResult> {
  // Before the id check: the demo's applications have no UUID, and its visitors need the sign-in message.
  const scope = await getSupabaseScope();
  if (!scope) return { ok: false, message: 'Sign in to add an interview.' };

  if (!UUID_RE.test(input.applicationId)) return { ok: false, message: 'Pick an application.' };
  if (!(INTERVIEW_STAGE_VALUES as readonly string[]).includes(input.stage)) return { ok: false, message: 'Pick a stage.' };
  let scheduledAt: string | null = null;
  if (input.scheduledAt) {
    const t = Date.parse(input.scheduledAt);
    if (Number.isNaN(t)) return { ok: false, message: 'Invalid date.' };
    scheduledAt = new Date(t).toISOString();
  }
  const notes = input.notes.trim().slice(0, 4000) || null;

  const { error } = await scope.supabase.from('interviews').insert({
    user_id: scope.userId,
    application_id: input.applicationId,
    stage: input.stage,
    scheduled_at: scheduledAt,
    outcome: 'pending',
    notes,
  });
  if (error) return { ok: false, message: error.message };

  revalidatePath('/interviews');
  revalidatePath('/applications');
  return { ok: true };
}
