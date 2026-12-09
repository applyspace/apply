'use client';

import { useState } from 'react';
import type { ApplicationStatus } from '@apply/core/applications';
import { HUB_STATUSES, byStatus, countByStatus, isClosed, type HubApplication } from '@/lib/applicationsHub';
import { useHubT } from '@/lib/applicationsI18n';
import { cn } from '@/lib/utils';
import { ApplicationCard } from './ApplicationCard';
import { STATUS_TONE } from './statusTone';

/** One column per status. Cards move by drag and drop (desktop) or by their status menu (everywhere). */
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
  const [dragOver, setDragOver] = useState<ApplicationStatus | null>(null);
  const counts = countByStatus(applications);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {/* Mobile: one column at a time, picked from a status strip. */}
      <div role="tablist" aria-label={t.title} className="flex gap-1.5 overflow-x-auto md:hidden">
        {HUB_STATUSES.map((s) => (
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
            {t.statusesShort[s]}
            <span className="tabular-nums opacity-70">{counts[s]}</span>
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto pb-4">
        {HUB_STATUSES.map((s) => {
          const items = byStatus(applications, s);
          return (
            <section
              key={s}
              aria-label={t.statuses[s]}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                setDragOver(s);
              }}
              onDragLeave={() => setDragOver((cur) => (cur === s ? null : cur))}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(null);
                const id = e.dataTransfer.getData('text/plain');
                const dropped = applications.find((a) => a.id === id);
                if (dropped && dropped.status !== s) onMove(id, s);
              }}
              className={cn(
                'min-w-0 flex-col rounded-xl bg-stone-50 p-1.5 ring-1 ring-stone-900/[0.04] transition-[box-shadow,background-color] duration-150 md:flex md:w-72 md:shrink-0',
                active === s ? 'flex w-full' : 'hidden',
                isClosed(s) && 'opacity-90',
                dragOver === s && 'bg-brand-50 ring-2 ring-brand-300',
              )}
            >
              <header className="flex items-center gap-2 px-2 pt-1 pb-2">
                <span aria-hidden className={cn('size-2 rounded-full', STATUS_TONE[s].dot)} />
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
    </div>
  );
}
