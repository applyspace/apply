import { BoardView, type BoardViewProps } from './BoardView';
import { PageHeader } from './parts';

/**
 * The hero screen: Applications page header (title and count only, founder 6 Dec 2026) above the Board.
 * Phones: a fixed height. From sm on, it fills a 16:9 window (founder, 8 Dec 2026); the Rejected bin sits at the
 * bottom, in the card's fade.
 */
export function HeroBoardScreen({ message = '', ...board }: BoardViewProps & { message?: string }) {
  return (
    <div className="flex h-[430px] flex-col sm:h-full">
      <PageHeader title="Applications" count={String(board.apps.length)} />
      <div className="min-h-0 flex-1 p-3">
        <BoardView eager {...board} />
      </div>
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  );
}
