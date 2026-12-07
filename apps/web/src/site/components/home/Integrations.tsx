import { BrandMark, Story } from './Story';
import { brandAssetUrl, brandIconUrl, brandLogoMarkUrl, brandSymbolUrl } from '@/lib/brandfetch';
import type { BrandLogo } from '@/site/content/home';
import { homeIntegrations, homeStories } from '@/site/content/home';

const logoUrl = (l: BrandLogo) =>
  'icon' in l ? brandIconUrl(l.icon) : 'symbol' in l ? brandSymbolUrl(l.symbol) : 'logo' in l ? brandLogoMarkUrl(l.logo) : brandAssetUrl(l.brand, l.asset);

/** A slight, fixed tilt per logo, so each group reads as a loose pile rather than a grid. */
const TILT = [-8, 5, -3, 7, -5, 4];

/**
 * Integrations (founder, 7 Dec 2026): the logos alone, slightly tilted and grouped by kind (Mail, Calendar, AI,
 * Docs), with no cards and no names. The names are only for screen readers.
 */
export function Integrations() {
  let n = 0;
  return (
    <Story id="integrations" story={homeStories.integrations}>
      <ul className="mx-auto flex max-w-[1000px] flex-wrap items-start justify-center gap-x-16 gap-y-12 sm:gap-x-20">
        {homeIntegrations.map((g) => (
          <li key={g.label} className="flex flex-col items-center">
            <ul aria-label={`${g.label}: ${g.items.map((i) => i.name).join(', ')}`} className="flex">
              {g.items.map((it, i) => {
                const tilt = TILT[n++ % TILT.length];
                return (
                  <li key={it.name} className={i > 0 ? '-ml-3' : undefined} style={{ transform: `rotate(${tilt}deg) translateY(${i % 2 ? 6 : 0}px)` }}>
                    <span className="flex size-[72px] items-center justify-center overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_rgb(44_13_41/0.06),0_10px_24px_rgb(44_13_41/0.08)]">
                      <BrandMark src={logoUrl(it.logo)} className={it.fill ? 'size-full object-cover' : (it.size ?? 'size-10')} />
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 font-mono text-xs tracking-wide text-stone-500 uppercase">{g.label}</p>
          </li>
        ))}
      </ul>
    </Story>
  );
}
