import { BrandMark, Story } from './Story';
import { brandIconUrl } from '@/lib/brandfetch';
import { homeIntegrations, homeStories } from '@/site/content/home';

/** Integrations (founder, 7 Dec 2026, in place of a "your AI" section): the tools Apply connects to, by category. */
export function Integrations() {
  return (
    <Story id="integrations" story={homeStories.integrations} tone="tools">
      <ul className="grid gap-3 p-5 sm:grid-cols-2 sm:p-8 lg:grid-cols-5 md:p-10">
        {homeIntegrations.map((g) => (
          <li key={g.label} className="rounded-2xl bg-white p-4 shadow-[inset_0_0_0_1px_rgb(44_13_41/0.06)] sm:p-5">
            <p className="font-mono text-xs tracking-wide text-stone-500 uppercase">{g.label}</p>
            <ul className="mt-4 space-y-3">
              {g.items.map((it) => (
                <li key={it.name} className="flex items-center gap-3">
                  <BrandMark name={it.name} src={brandIconUrl(it.domain)} size="size-8" />
                  <span className="text-[15px] tracking-tight text-stone-950">{it.name}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Story>
  );
}
