import { Story } from './Story';
import { DemoIsland } from '@/site/components/demos/DemoIsland';
import { DemoStatic } from '@/site/components/demos/DemoStatic';
import { HUB_VIEWS } from '@/site/components/demos/copy';
import { homeStories } from '@/site/content/home';

const views = HUB_VIEWS.map((v) => ({ ...v }));

/**
 * Track (founder, 7 Dec 2026): a centred section about choosing the right view. The Board, Table, Timeline and Map
 * switch stands in for the lead, right under the title, above the live Applications view (no app sidebar, no points).
 * It opens on the Table, since the hero shows the Board.
 */
export function Track({ figureLabel, bare = false }: { figureLabel: string; bare?: boolean }) {
  return (
    <Story id="track" story={homeStories.track} bare={bare} eyebrow="Track">
      <div className="mx-auto max-w-[1120px]">
        <DemoIsland demo="applications" label="Applications demo with Board, Table, Timeline and Map views" props={{ views, figureLabel, initial: 'table', bare: true, tabsAbove: true }}>
          <DemoStatic demo="applications" views={views} initial="table" bare tabsAbove figureLabel={figureLabel} />
        </DemoIsland>
      </div>
    </Story>
  );
}
