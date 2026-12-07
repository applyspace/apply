import { Story } from './Story';
import { DemoIsland } from '@/site/components/demos/DemoIsland';
import { INTERVIEW_INITIAL, InterviewScreen } from '@/site/components/demos/InterviewScreen';
import { homeStories } from '@/site/content/home';

/** Prepare (founder, 7 Dec 2026): the live interview prep, round by round. */
export function Prepare() {
  return (
    <Story id="prepare" story={homeStories.prepare} tone="prepare">
      <div className="home-story-screen">
        <DemoIsland demo="interviews" label="Interview prep demo, try the rounds">
          <InterviewScreen state={INTERVIEW_INITIAL} />
        </DemoIsland>
      </div>
    </Story>
  );
}
