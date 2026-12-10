import { BoardView, type BoardViewProps } from './BoardView';
import { HUB_VIEWS } from './copy';
import { HubTools, ViewPills } from './parts';

/**
 * The hero screen: the Applications page as in the app, title and count, then the toolbar (view switch with Board
 * selected, filter and search icons, New), then the Board. All still. On phones the pills show icons only.
 * Phones: a fixed height. From sm on, it fills a 16:9 window (founder, 8 Dec 2026) and fades out at the bottom.
 */
export function HeroBoardScreen({ message = '', ...board }: BoardViewProps & { message?: string }) {
  return (
    <div className="flex h-[430px] flex-col sm:h-full">
      {/* As in the app: the title, then the toolbar (views on the left; filter, search and New on the right). */}
      <div className="flex flex-col gap-3 px-4 pt-4 pb-1 sm:px-5">
        <p className="text-[17px] font-semibold tracking-tight text-stone-950">
          Applications
          <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 align-middle text-xs font-medium tabular-nums text-stone-500">{board.apps.length}</span>
        </p>
        <div className="flex items-center gap-3">
          <ViewPills views={HUB_VIEWS} active="board" />
          <HubTools className="max-sm:hidden" />
        </div>
      </div>
      <div className="min-h-0 flex-1 p-3">
        <BoardView eager {...board} />
      </div>
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  );
}
