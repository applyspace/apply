'use client';

import { useState, useSyncExternalStore } from 'react';
import { useLocale } from '@/components/providers/Providers';
import { JOB_BOARDS } from '@/components/connections/boards';
import { connectBoard, isDesktopShell, useDeviceBoardStatuses } from '@/components/connections/connectBoard';
import { brandIconUrl } from '@/lib/brandfetch';
import { DESKTOP_DOWNLOAD_URL } from '@/site/lib/env';
import { cn } from '@/lib/utils';

const noop = () => () => {};

/**
 * Settings > Connections: every job board, its state, and how to connect it.
 * Boards connect in Apply for Mac with the user's own sessions; cookies never leave the device (ADR-004/ADR-006).
 */
export function JobBoardsList({ statuses: serverStatuses }: { statuses: Record<string, boolean> }) {
  const { t } = useLocale();
  const device = useDeviceBoardStatuses();
  const statuses = { ...serverStatuses, ...Object.fromEntries(Object.entries(device).filter(([, on]) => on)) };
  const c = t.connectBoards;
  const inDesktop = useSyncExternalStore(noop, isDesktopShell, () => false);
  const [pending, setPending] = useState<string | null>(null);

  const onConnect = async (id: string) => {
    setPending(id);
    try {
      await connectBoard(id);
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-stone-950">{c.sectionTitle}</p>
        {!inDesktop &&
          (DESKTOP_DOWNLOAD_URL ? (
            <a
              href={DESKTOP_DOWNLOAD_URL}
              className="inline-flex h-8 items-center rounded-lg bg-stone-950 px-3 text-xs font-medium text-white hover:bg-stone-900"
            >
              {c.download}
            </a>
          ) : (
            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-500">{c.comingSoon}</span>
          ))}
      </div>
      {!inDesktop && <p className="text-xs text-stone-500">{c.desktopOnly}</p>}
      <ul className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
        {JOB_BOARDS.map((b) => {
          const connected = b.source ? (statuses[b.source] ?? false) : false;
          return (
            <li key={b.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brandIconUrl(b.domain)} alt="" width={28} height={28} className="size-7 rounded-lg border border-stone-200" />
                <span className="truncate text-sm font-medium text-stone-950">{b.label}</span>
              </div>
              {!b.source ? (
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-500">{c.soon}</span>
              ) : connected ? (
                <span className="flex items-center gap-1.5 text-xs text-stone-700">
                  <span className="size-1.5 rounded-full bg-green-500" aria-hidden="true" />
                  {c.connected}
                </span>
              ) : inDesktop ? (
                <button
                  type="button"
                  disabled={pending !== null}
                  onClick={() => onConnect(b.id)}
                  className="inline-flex h-8 items-center rounded-lg border border-stone-200 bg-white px-3 text-xs font-medium text-stone-950 hover:bg-stone-50 disabled:opacity-40"
                >
                  {c.connect}
                </button>
              ) : (
                <span className={cn('text-xs text-stone-500')}>{c.notConnected}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
