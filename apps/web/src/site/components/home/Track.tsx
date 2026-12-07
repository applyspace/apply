import { PointList, Story } from './Story';
import { DemoIsland } from '@/site/components/demos/DemoIsland';
import { DemoStatic } from '@/site/components/demos/DemoStatic';
import { HUB_VIEWS } from '@/site/components/demos/copy';
import { homeStories } from '@/site/content/home';

const views = HUB_VIEWS.map((v) => ({ ...v }));

/**
 * Track (founder, 7 Dec 2026): the points on the left, the live Applications view on the right, with no app sidebar
 * and the Board, Table, Timeline and Map switch in its header. It opens on the Table, since the hero shows the Board.
 */
export function Track({ figureLabel }: { figureLabel: string }) {
  return (
    <Story id="track" story={homeStories.track} align="right" width={1240}>
      <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-[250px_1fr] lg:gap-14">
        <PointList points={homeStories.track.points} />
        <div className="min-w-0 rounded-2xl shadow-[0_24px_60px_rgb(44_13_41/0.07)]">
          <DemoIsland demo="applications" label="Applications demo with Board, Table, Timeline and Map views" props={{ views, figureLabel, initial: 'table', bare: true }}>
            <DemoStatic demo="applications" views={views} initial="table" bare figureLabel={figureLabel} />
          </DemoIsland>
        </div>
      </div>
    </Story>
  );
}
