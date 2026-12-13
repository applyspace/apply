'use client';

import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { File01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { BoardLogos } from '@/components/connections/BoardLogos';
import { countConnected } from '@/components/connections/boards';
import { useDeviceBoardStatuses, useDeviceBoardStatusesRead } from '@/components/connections/connectBoard';
import { LinkedInIcon } from '@/components/icons/LinkedInIcon';
import { NewSearchDialog } from '@/components/layout/NewSearchDialog';
import type { ImportSource } from '@/components/onboarding/v2/ImportDropzone';
import { useLocale } from '@/components/providers/Providers';
import { useSettingsModal } from '@/components/settings/SettingsModalProvider';
import { Button } from '@/components/ui/button';
import type { HomeSetup as HomeSetupState } from '@/lib/home';
import { cn } from '@/lib/utils';
import { HomeSkeleton } from './HomeSkeleton';
import { ProfileImportDialog } from './ProfileImportDialog';

const fill = (template: string, n: number) => template.replace('{n}', String(n));

/**
 * Home until the account is set up: three steps (profile, search criteria, job boards) and nothing else.
 * Once all three are done, Home shows the dashboard passed as `children`. Job boards connected in the Mac
 * app count too; Home waits for the app's answer so the dashboard never flashes the setup first.
 */
export function HomeGate({
  setup,
  connectedBoards,
  firstName,
  children,
}: {
  /** Null without an account (demo, preview): the dashboard shows. */
  setup: HomeSetupState | null;
  connectedBoards: number;
  firstName: string;
  children: React.ReactNode;
}) {
  const deviceBoards = countConnected(useDeviceBoardStatuses());
  const deviceRead = useDeviceBoardStatusesRead();

  if (!setup) return children;
  const boards = connectedBoards + deviceBoards > 0;
  if (setup.profile && setup.search && boards) return children;
  // Profile and search are done: only the boards are missing, and the Mac app may still answer "connected".
  if (setup.profile && setup.search && !deviceRead) return <HomeSkeleton />;
  return <HomeSetup setup={setup} boards={boards} firstName={firstName} />;
}

function HomeSetup({ setup, boards, firstName }: { setup: HomeSetupState; boards: boolean; firstName: string }) {
  const { t } = useLocale();
  const copy = t.home.setup;
  const { openSettings } = useSettingsModal();
  const [importSource, setImportSource] = useState<ImportSource | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const done = [setup.profile, setup.search, boards];
  const doneCount = done.filter(Boolean).length;
  // The first step left to do gets the primary buttons.
  const next = done.indexOf(false);

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-8 px-4 py-10 sm:px-8 md:py-16">
      <header>
        <p className="text-sm text-muted-foreground">
          {firstName ? t.home.greeting.replace('{name}', firstName) : t.home.greetingAnonymous}
        </p>
        <h1 className="mt-2 font-display text-[2.25rem] leading-[1.05] text-foreground sm:text-[2.75rem]">{copy.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{copy.subtitle}</p>
      </header>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={3}
            aria-valuenow={doneCount}
            aria-label={fill(copy.progress, doneCount)}
            className="flex flex-1 gap-1"
          >
            {done.map((d, i) => (
              <span key={i} className={cn('h-1 flex-1 rounded-full', d ? 'bg-foreground' : 'bg-muted')} />
            ))}
          </div>
          <span className="text-xs tabular-nums text-muted-foreground">{fill(copy.progress, doneCount)}</span>
        </div>

        <ol className="flex flex-col gap-3">
          <SetupStep index={0} done={done[0]} title={copy.profile.title} body={copy.profile.body}>
            <Button variant={next === 0 ? 'default' : 'outline'} className="gap-1.5" onClick={() => setImportSource('cv')}>
              <HugeiconsIcon icon={File01Icon} size={16} aria-hidden="true" />
              {copy.profile.resume}
            </Button>
            <Button variant="outline" className="gap-1.5" onClick={() => setImportSource('linkedin')}>
              <LinkedInIcon className="size-4 text-[#0A66C2]" />
              {copy.profile.linkedin}
            </Button>
          </SetupStep>

          <SetupStep index={1} done={done[1]} title={copy.search.title} body={copy.search.body}>
            <Button variant={next === 1 ? 'default' : 'outline'} onClick={() => setSearchOpen(true)}>
              {copy.search.action}
            </Button>
          </SetupStep>

          <SetupStep index={2} done={done[2]} title={copy.boards.title} body={copy.boards.body} aside={<BoardLogos size={24} />}>
            <Button variant={next === 2 ? 'default' : 'outline'} onClick={() => openSettings('connectors')}>
              {copy.boards.action}
            </Button>
          </SetupStep>
        </ol>
      </div>

      <ProfileImportDialog
        open={importSource !== null}
        onOpenChange={(open) => !open && setImportSource(null)}
        source={importSource ?? 'cv'}
      />
      <NewSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        plan={setup.plan}
        searchCount={setup.searchCount}
        stayOnPage
      />
    </div>
  );
}

/** One setup step: number (a tick once done), title, text and its actions. A done step folds to its title. */
function SetupStep({
  index,
  done,
  title,
  body,
  aside,
  children,
}: {
  index: number;
  done: boolean;
  title: string;
  body: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { t } = useLocale();
  const copy = t.home.setup;
  return (
    <li className={cn('flex gap-4 rounded-2xl border bg-card p-5', done && 'bg-transparent')}>
      <span
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
          done ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground',
        )}
      >
        {done ? (
          <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <span aria-hidden="true">{index + 1}</span>
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex min-h-7 items-center justify-between gap-3">
          <h2 className={cn('text-[15px] font-semibold text-foreground', done && 'text-muted-foreground')}>
            <span className="sr-only">{fill(copy.stepLabel, index + 1)}: </span>
            {title}
          </h2>
          {done ? <span className="text-xs font-medium text-muted-foreground">{copy.done}</span> : aside}
        </div>
        {!done && (
          <>
            <p className="mt-1 max-w-[34rem] text-sm text-muted-foreground">{body}</p>
            <div className="mt-4 flex flex-wrap gap-2">{children}</div>
          </>
        )}
      </div>
    </li>
  );
}
