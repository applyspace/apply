import { BoardView, type BoardViewProps } from './BoardView';
import { HUB_VIEWS } from './copy';
import { Icon, PageHeader, ViewPills } from './parts';

/**
 * The hero screen: the Applications page header above the Board. The header holds the title and count, the view
 * switch with Board selected (the same pills as the Track section) and a "New" button on the right (founder, 8 Dec
 * 2026), all still. On phones the pills show icons only, on a row of their own under the title.
 * Phones: a fixed height. From sm on, it fills a 16:9 window (founder, 8 Dec 2026) and fades out at the bottom.
 */
export function HeroBoardScreen({ message = '', ...board }: BoardViewProps & { message?: string }) {
  return (
    <div className="flex h-[430px] flex-col sm:h-full">
      <PageHeader title="Applications" count={String(board.apps.length)}>
        <ViewPills views={HUB_VIEWS} active="board" className="max-sm:order-last" />
        <span className="ml-auto inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-stone-950 px-3 text-[13px] font-medium text-white">
          <Icon name="add" size={14} strokeWidth={2} />
          New
        </span>
      </PageHeader>
      <div className="min-h-0 flex-1 p-3">
        <BoardView eager {...board} />
      </div>
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  );
}
