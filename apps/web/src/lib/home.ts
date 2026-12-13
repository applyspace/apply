import { readApplications, readInterviews } from '@/lib/applications';
import { getAccount, listDocuments, listExperiences } from '@/lib/candidate-profile';
import { readSearches } from '@/lib/searches';
import type { AccountPlan } from '@apply/core/candidate-profile';
import { buildHomeDashboard, type HomeDashboard } from '@/lib/homeDashboard';
import { readOffers } from '@/lib/offers';
import { readSettings } from '@/lib/settings';
import { getSupabaseScope } from '@/lib/supabase/scope';

/** Whether a CV is in the user's documents. Never throws; false on the demo and when signed out. */
async function readHasCv(): Promise<boolean> {
  const scope = await getSupabaseScope();
  if (!scope) return false;
  try {
    return (await listDocuments(scope)).some((d) => d.kind === 'cv');
  } catch {
    return false;
  }
}

/**
 * Everything the Home dashboard shows, built from the shared readers
 * (Supabase when signed in, fixtures on the public demo). No new query:
 * the view model is computed by `buildHomeDashboard` (pure, unit-tested).
 */
export async function readHomeDashboard(): Promise<HomeDashboard> {
  const [settings, applications, interviews, offers, hasCv] = await Promise.all([
    readSettings(),
    readApplications(),
    readInterviews(),
    readOffers(),
    readHasCv(),
  ]);

  return buildHomeDashboard({
    applications,
    interviews,
    offers,
    profile: {
      firstName: settings.firstName,
      lastName: settings.lastName,
      jobTitle: settings.jobTitle,
      location: settings.location,
      searchTitles: settings.searchTitles,
      salaryMin: settings.salaryMin,
      hasCv,
    },
    now: Date.now(),
  });
}

/** What the Home setup needs to know. Job boards are counted apart (the Mac app adds its own on the client). */
export interface HomeSetup {
  /** A CV is stored or at least one experience is in the profile. */
  profile: boolean;
  /** At least one search profile exists. */
  search: boolean;
  searchCount: number;
  plan: AccountPlan | null;
}

/**
 * Setup state of a signed-in account, or null without an account (the demo and the read-only preview
 * show the dashboard). A part that cannot be read counts as done, so a Supabase hiccup never locks
 * someone out of their dashboard.
 */
export async function readHomeSetup(): Promise<HomeSetup | null> {
  const scope = await getSupabaseScope();
  if (!scope) return null;
  const done = <T,>(read: Promise<T>, test: (value: T) => boolean) => read.then(test, () => true);
  const [hasCv, hasExperience, searches, plan] = await Promise.all([
    done(listDocuments(scope), (docs) => docs.some((d) => d.kind === 'cv')),
    done(listExperiences(scope), (items) => items.length > 0),
    readSearches().catch(() => null),
    getAccount(scope).then((a) => a.plan, () => null),
  ]);
  return {
    profile: hasCv || hasExperience,
    search: searches === null || searches.length > 0,
    searchCount: searches?.length ?? 0,
    plan,
  };
}
