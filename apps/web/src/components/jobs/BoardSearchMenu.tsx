'use client';

import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { PlusSignIcon, Search01Icon } from '@hugeicons/core-free-icons';
import type { Search } from '@apply/core/records';
import type { Source } from '@apply/core/platforms';
import { JOB_BOARDS, type JobBoard } from '@/components/connections/boards';
import { useDeviceBoardStatuses } from '@/components/connections/connectBoard';
import { useLocale } from '@/components/providers/Providers';
import { useSettingsModal } from '@/components/settings/SettingsModalProvider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { analytics } from '@/lib/analytics';
import { boardSearchUrl } from '@/lib/boardSearch';
import { brandIconUrl } from '@/lib/brandfetch';
import { getDesktopBridge } from '@/lib/desktop';

/**
 * Apply for Mac: opens the search on one of the job boards connected on this device. The user browses the
 * board in their own session and keeps the offers they like (BoardOfferInbox saves them).
 */
export function BoardSearchMenu({ search }: { search: Search }) {
  const { t } = useLocale();
  const c = t.connectBoards;
  const connected = useDeviceBoardStatuses();
  const { openSettings } = useSettingsModal();
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const boards = JOB_BOARDS.filter((b): b is JobBoard & { source: Source } => Boolean(b.source && connected[b.id]));

  const open = async (board: JobBoard & { source: Source }) => {
    setMessage(null);
    try {
      await getDesktopBridge()?.searchBoard?.(board.id, boardSearchUrl(board.source, search));
      setMessage({ text: c.keepHint, error: false });
      analytics.capture('board_search_opened', { platform: board.id });
    } catch {
      setMessage({ text: c.connectError.replace('{board}', board.label), error: true });
    }
  };

  return (
    <div className="mt-0.5 flex shrink-0 items-center gap-3">
      <span
        role="status"
        aria-live="polite"
        className={`max-w-72 text-sm ${message?.error ? 'text-destructive' : 'text-muted-foreground'}`}
      >
        {message?.text}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-stone-950 px-3.5 text-sm font-medium text-white transition-colors hover:bg-stone-800">
          <HugeiconsIcon icon={Search01Icon} size={14} aria-hidden="true" />
          {c.searchNow}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-60">
          {boards.length > 0 && (
            <>
              <DropdownMenuGroup>
                <DropdownMenuLabel>{c.searchOn}</DropdownMenuLabel>
                {boards.map((b) => (
                  <DropdownMenuItem key={b.id} onClick={() => void open(b)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={brandIconUrl(b.domain)} alt="" width={20} height={20} className="size-5 rounded-md" />
                    {b.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem onClick={() => openSettings('connectors')}>
            <HugeiconsIcon icon={PlusSignIcon} size={16} aria-hidden="true" />
            {c.connectMore}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
