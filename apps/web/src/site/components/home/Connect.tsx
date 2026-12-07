import { BrandMark, Story } from './Story';
import { brandIconUrl } from '@/lib/brandfetch';
import { DemoIsland } from '@/site/components/demos/DemoIsland';
import { SearchScreen, SEARCH_INITIAL } from '@/site/components/demos/SearchScreen';
import { homeSections, homeStories } from '@/site/content/home';

/**
 * Connect your job boards (founder, 7 Dec 2026): merges "every job board, one search" and "your accounts, your data".
 * The boards' logos (the only place their brands appear), then the live search over them. Replaces Boards.tsx.
 */
export function Connect() {
  return (
    <Story id="connect" story={homeStories.connect} tone="find">
      <ul className="flex flex-wrap justify-center gap-2 px-5 pt-6 sm:gap-2.5 sm:px-8 sm:pt-8">
        {homeSections.boards.items.map((b) => (
          <li key={b.domain} className="flex h-11 items-center gap-2.5 rounded-full bg-white/85 pr-4 pl-1.5 shadow-[inset_0_0_0_1px_rgb(44_13_41/0.06)]">
            <BrandMark name={b.name} src={brandIconUrl(b.domain)} size="size-8 rounded-full" />
            <span className="text-sm whitespace-nowrap text-stone-950">{b.name}</span>
          </li>
        ))}
      </ul>
      <div className="home-story-screen">
        <DemoIsland demo="search" label="Search demo, try the filters">
          <SearchScreen state={SEARCH_INITIAL} />
        </DemoIsland>
      </div>
    </Story>
  );
}
