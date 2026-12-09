import { Suspense } from 'react';
import { HomeDashboard } from '@/components/home/HomeDashboard';
import { HomeGate } from '@/components/home/HomeSetup';
import { HomeSkeleton } from '@/components/home/HomeSkeleton';
import { readHomeDashboard, readHomeSetup } from '@/lib/home';
import { getSupabaseScope } from '@/lib/supabase/scope';
import { countConnectedSources } from '@/lib/settings';
import { ALL_SOURCES } from '@/lib/sources';

/**
 * Reads on the server, then hands plain view models to the client (strings follow the viewer's locale).
 * Until profile, search criteria and job boards are set up, Home shows only those three steps.
 */
async function HomeContent() {
  const [data, scope, setup, connectedBoards] = await Promise.all([
    readHomeDashboard(),
    getSupabaseScope(),
    readHomeSetup(),
    countConnectedSources(ALL_SOURCES),
  ]);
  return (
    <HomeGate setup={setup} connectedBoards={connectedBoards} firstName={data.firstName}>
      {/* Creating an application needs an account: hidden on the read-only demo. */}
      <HomeDashboard data={data} canCreate={scope !== null} />
    </HomeGate>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
