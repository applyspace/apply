import { Story } from './Story';
import { DemoIsland } from '@/site/components/demos/DemoIsland';
import { INTERVIEW_INITIAL, InterviewScreen } from '@/site/components/demos/InterviewScreen';
import { homeStories } from '@/site/content/home';

/** Prepare (founder, 7 Dec 2026): centred, the live interview prep alone in a 16:9 window, walking through the rounds by itself. */
export function Prepare() {
  return (
    <Story id="prepare" story={homeStories.prepare}>
      <div className="mx-auto max-w-[1120px] rounded-2xl shadow-[0_24px_60px_rgb(44_13_41/0.07)]">
        <DemoIsland demo="interviews" label="Interview prep demo, try the rounds" props={{ autoplay: true, wide: true }}>
          <InterviewScreen state={INTERVIEW_INITIAL} wide />
        </DemoIsland>
      </div>
    </Story>
  );
}
