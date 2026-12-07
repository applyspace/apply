import { Story } from './Story';
import { DemoIsland } from '@/site/components/demos/DemoIsland';
import { DemoStatic } from '@/site/components/demos/DemoStatic';
import { HUB_VIEWS } from '@/site/components/demos/copy';
import { homeStories } from '@/site/content/home';

const views = HUB_VIEWS.map((v) => ({ ...v }));

/** Track (founder, 7 Dec 2026): the live Applications hub, with its Board, Table, Timeline and Map views. It opens on
 * the Table, since the hero already shows the Board. */
export function Track({ figureLabel }: { figureLabel: string }) {
  return (
    <Story id="track" story={homeStories.track} tone="track">
      <div className="home-story-screen">
        <DemoIsland demo="applications" label="Applications demo with Board, Table, Timeline and Map views" props={{ views, figureLabel, initial: 'table' }}>
          <DemoStatic demo="applications" views={views} initial="table" figureLabel={figureLabel} />
        </DemoIsland>
      </div>
    </Story>
  );
}
