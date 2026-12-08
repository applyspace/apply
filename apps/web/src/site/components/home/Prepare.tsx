import { Story } from './Story';
import { DemoIsland } from '@/site/components/demos/DemoIsland';
import { INTERVIEW_INITIAL, InterviewScreen } from '@/site/components/demos/InterviewScreen';
import { homeStories } from '@/site/content/home';

/** Prepare (founder, 7 Dec 2026): centred, the live interview prep alone in a 16:9 window, walking through the rounds by itself. */
export function Prepare({ bare = false }: { bare?: boolean }) {
  return (
    <Story id="prepare" story={homeStories.prepare} bare={bare} eyebrow="Prepare">
      {/* A still screen that plays by itself (founder, 8 Dec 2026): nothing inside reacts to the pointer or the keyboard.
          From lg the window fades out at the bottom like the hero's and Track's (--window-fade), so it drops the shadow
          that would draw its bottom edge back. */}
      <div inert className="pointer-events-none mx-auto max-w-[1120px] rounded-2xl shadow-[0_24px_60px_rgb(44_13_41/0.07)] select-none lg:shadow-none">
        <DemoIsland demo="interviews" label="Interview prep, walking through the rounds by itself" props={{ autoplay: true, wide: true }}>
          <InterviewScreen state={INTERVIEW_INITIAL} wide />
        </DemoIsland>
      </div>
    </Story>
  );
}
