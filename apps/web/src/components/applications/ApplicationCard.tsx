'use client';

import { HugeiconsIcon } from '@hugeicons/react';
import { Calendar03Icon, Clock01Icon, Location06Icon } from '@hugeicons/core-free-icons';
import type { ApplicationStatus } from '@apply/core/applications';
import { daysBetween, formatSalary, needsAttention, type HubApplication } from '@/lib/applicationsHub';
import { useHubT } from '@/lib/applicationsI18n';
import { cn } from '@/lib/utils';
import { CompanyLogo } from './CompanyLogo';
import { StatusMenu } from './StatusMenu';
import { formatDay } from './dates';

/**
 * Board card: the role and the company, the place and the posted salary, then the next step as a chip (the
 * interview day in blue, a deadline in amber when it is close). The three dots move the card to another column.
 */
export function ApplicationCard({
  application,
  now,
  onOpen,
  onMove,
}: {
  application: HubApplication;
  now: number;
  onOpen: (application: HubApplication) => void;
  onMove: (id: string, status: ApplicationStatus) => void;
}) {
  const { t, locale } = useHubT();
  const a = application;
  const days = daysBetween(a.appliedAt, now);
  const applied = days <= 0 ? t.today : t.daysAgo(days);
  const attention = needsAttention(a, now);
  const salary = formatSalary(a.salaryMinEur, a.salaryMaxEur);

  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', a.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      className="group relative cursor-grab rounded-xl bg-card text-card-foreground shadow-[0_1px_2px_rgb(28_25_23/0.05)] ring-1 ring-stone-900/[0.07] transition-shadow hover:shadow-sm active:cursor-grabbing"
    >
      <StatusMenu status={a.status} onSelect={(s) => onMove(a.id, s)} className="absolute top-2 right-2" />
      <button
        type="button"
        onClick={() => onOpen(a)}
        className="flex w-full min-w-0 flex-col gap-2.5 rounded-xl p-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
      >
        <span className="flex items-center gap-2.5 pr-7">
          <CompanyLogo name={a.companyName} domain={a.companyDomain} />
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium text-foreground">{a.jobTitle}</span>
            <span className="block truncate text-xs text-muted-foreground">{a.companyName}</span>
          </span>
        </span>

        <span className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1">
            <HugeiconsIcon icon={Location06Icon} size={12} className="shrink-0" />
            <span className="truncate">{a.location ?? '-'}</span>
          </span>
          <span className="ml-auto shrink-0 tabular-nums" title={`${t.appliedOn} ${applied}`}>
            {salary ?? applied}
          </span>
        </span>

        {(a.nextInterviewAt || a.deadlineAt) && (
          <span className="flex flex-wrap gap-1.5">
            {a.nextInterviewAt && (
              <span className="inline-flex h-6 items-center gap-1 rounded-md bg-blue-50 px-2 text-[11.5px] font-medium text-blue-700">
                <HugeiconsIcon icon={Calendar03Icon} size={12} />
                {t.interview} {formatDay(a.nextInterviewAt, locale)}
              </span>
            )}
            {a.deadlineAt && (
              <span
                className={cn(
                  'inline-flex h-6 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium',
                  attention ? 'bg-amber-50 text-amber-700' : 'bg-stone-100 text-stone-600',
                )}
              >
                <HugeiconsIcon icon={Clock01Icon} size={12} />
                {t.deadline} {formatDay(a.deadlineAt, locale)}
              </span>
            )}
          </span>
        )}
      </button>
    </article>
  );
}
