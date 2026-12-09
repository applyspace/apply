'use client';

import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import type { ApplicationStatus } from '@apply/core/applications';
import { BIN_STATUSES, HUB_STATUSES, byStatus, countByStatus, type HubApplication } from '@/lib/applicationsHub';
import { useHubT } from '@/lib/applicationsI18n';
import { cn } from '@/lib/utils';
import { ApplicationCard } from './ApplicationCard';
import { StatusIcon } from './StatusIcon';

/** Board columns; rejected and withdrawn applications sit apart, in the bin under them. */
const COLUMNS = HUB_STATUSES.filter((s) => !BIN_STATUSES.includes(s));

/** Drop target props for one status: highlights while a card is over it, moves the card on drop. */
function useDrop(applications: HubApplication[], onMove: (id: string, status: ApplicationStatus) => void) {
  const [over, setOver] = useState<ApplicationStatus | null>(null);
  const props = (s: ApplicationStatus) => ({
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      setOver(s);
    },
    onDragLeave: () => setOver((cur) => (cur === s ? null : cur)),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setOver(null);
      const id = e.dataTransfer.getData('text/plain');
      const dropped = applications.find((a) => a.id === id);
      // Moving within the bin changes nothing.
      const withinBin = s === 'rejected' && BIN_STATUSES.includes(dropped?.status ?? 'waiting');
      if (dropped && dropped.status !== s && !withinBin) onMove(id, s);
    },
  });
  return { over, props };
}

/**
 * One column per open status, the rejected and withdrawn ones in a bin at the bottom (folded by default). Cards move by drag and
 * drop (desktop) or by their menu (everywhere).
 */
export function BoardLayout({
  applications,
  now,
  onOpen,
  onMove,
}: {
  applications: HubApplication[];
  now: number;
  onOpen: (application: HubApplication) => void;
  onMove: (id: string, status: ApplicationStatus) => void;
}) {
  const { t } = useHubT();
  const [active, setActive] = useState<ApplicationStatus>('waiting');
  const [binOpen, setBinOpen] = useState(false);
  const { over, props } = useDrop(applications, onMove);
  const counts = countByStatus(applications);
  const binned = applications
    .filter((a) => BIN_STATUSES.includes(a.status))
    .sort((x, y) => y.appliedAt.localeCompare(x.appliedAt));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {/* Mobile: one column at a time, picked from a status strip. */}
      <div role="tablist" aria-label={t.title} className="flex gap-1 overflow-x-auto md:hidden">
        {COLUMNS.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={active === s}
            onClick={() => setActive(s)}
            className={cn(
              'inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium ring-1 ring-inset transition-colors',
              active === s ? 'bg-background text-foreground shadow-sm ring-stone-300' : 'bg-stone-100 text-stone-600 ring-transparent',
            )}
          >
            <StatusIcon status={s} size={12} />
            {t.statusesShort[s]}
            <span className="tabular-nums opacity-70">{counts[s]}</span>
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto pb-1">
        {COLUMNS.map((s) => {
          const items = byStatus(applications, s);
          return (
            <section
              key={s}
              aria-label={t.statuses[s]}
              {...props(s)}
              className={cn(
                'min-w-0 flex-col rounded-xl bg-stone-50 p-1.5 ring-1 ring-stone-900/[0.04] transition-[box-shadow,background-color] duration-150 md:flex md:w-72 md:shrink-0',
                active === s ? 'flex w-full' : 'hidden',
                over === s && 'bg-brand-50 ring-2 ring-brand-300',
              )}
            >
              <header className="flex items-center gap-2 px-2 pt-1 pb-2">
                <StatusIcon status={s} />
                <h2 className="truncate text-[13px] font-medium text-foreground">{t.statuses[s]}</h2>
                <span className="ml-auto rounded-md bg-background px-1.5 text-[11px] tabular-nums text-muted-foreground ring-1 ring-stone-900/[0.06]">
                  {counts[s]}
                </span>
              </header>
              <div className="flex flex-col gap-2 overflow-y-auto p-0.5">
                {items.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-stone-300 px-3 py-6 text-center text-xs text-muted-foreground">
                    {t.emptyColumn}
                  </p>
                ) : (
                  items.map((a) => (
                    <ApplicationCard key={a.id} application={a} now={now} onOpen={onOpen} onMove={onMove} />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* The bin: rejected and withdrawn applications, under the columns. Drop a card on it to reject it. */}
      <section
        aria-label={t.bin}
        {...props('rejected')}
        className={cn(
          'shrink-0 rounded-xl bg-stone-50 p-1.5 ring-1 ring-stone-900/[0.04] transition-[box-shadow,background-color] duration-150',
          over === 'rejected' && 'bg-red-50 ring-2 ring-red-200',
        )}
      >
        <button
          type="button"
          aria-expanded={binOpen}
          onClick={() => setBinOpen((o) => !o)}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <StatusIcon status="rejected" />
          <h2 className="text-[13px] font-medium text-foreground">{t.bin}</h2>
          <span className="rounded-md bg-background px-1.5 text-[11px] tabular-nums text-muted-foreground ring-1 ring-stone-900/[0.06]">
            {binned.length}
          </span>
          {binned.length > 0 && (
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              size={14}
              className={cn('ml-auto text-muted-foreground transition-transform', binOpen && 'rotate-180')}
            />
          )}
        </button>
        {binOpen && binned.length > 0 && (
          <div className="mt-1.5 grid grid-cols-1 gap-2 p-0.5 opacity-80 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {binned.map((a) => (
              <ApplicationCard key={a.id} application={a} now={now} onOpen={onOpen} onMove={onMove} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
