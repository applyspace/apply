import { PointList, Story } from './Story';
import { DemoIsland } from '@/site/components/demos/DemoIsland';
import { INTERVIEW_INITIAL, InterviewScreen } from '@/site/components/demos/InterviewScreen';
import { homeStories } from '@/site/content/home';

/** Prepare (founder, 7 Dec 2026): the live interview prep on the left, the points on the right (Track mirrored). */
export function Prepare() {
  return (
    <Story id="prepare" story={homeStories.prepare} align="left" width={1240}>
      <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-[1fr_250px] lg:gap-14">
        <div className="order-2 min-w-0 rounded-2xl shadow-[0_24px_60px_rgb(44_13_41/0.07)] lg:order-1">
          <DemoIsland demo="interviews" label="Interview prep demo, try the rounds">
            <InterviewScreen state={INTERVIEW_INITIAL} />
          </DemoIsland>
        </div>
        <div className="order-1 lg:order-2">
          <PointList points={homeStories.prepare.points} />
        </div>
      </div>
    </Story>
  );
}
