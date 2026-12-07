import { BoardView, type BoardViewProps } from './BoardView';
import { PageHeader } from './parts';

/**
 * The hero screen: Applications page header (title and count only, founder 6 Dec 2026) above the Board.
 * Fixed height, so moving cards never shifts the page.
 */
export function HeroBoardScreen({ message = '', ...board }: BoardViewProps & { message?: string }) {
  return (
    <div className="flex h-[430px] flex-col sm:h-[470px]">
      <PageHeader title="Applications" count={String(board.apps.length)} />
      <div className="min-h-0 flex-1 p-3">
        <BoardView {...board} bin={false} />
      </div>
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  );
}
