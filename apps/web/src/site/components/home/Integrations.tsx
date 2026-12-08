import { BrandMark, Story } from './Story';
import { brandAssetUrl, brandIconUrl, brandLogoMarkUrl, brandSymbolUrl } from '@/lib/brandfetch';
import type { BrandLogo, HomeIntegration } from '@/site/content/home';
import { homeIntegrations, homeSections, homeStories } from '@/site/content/home';

const logoUrl = (l: BrandLogo) =>
  'icon' in l ? brandIconUrl(l.icon) : 'symbol' in l ? brandSymbolUrl(l.symbol) : 'logo' in l ? brandLogoMarkUrl(l.logo) : brandAssetUrl(l.brand, l.asset);

/** Logos whose mark sits small in its file get a bigger box (same hints as before: size-12, size-14). */
const SCALE: Record<string, string> = { 'size-12': '64%', 'size-14': '74%' };

/**
 * Integrations (founder, 8 Dec 2026, from a reference): the logos on soft tiles, in two centred rows, the second half a tile off the first. Job boards and tools mix along the strip, each tile joined to
 * the next by a small waisted bridge. Every product appears once (Outlook stands for mail and calendar). The names
 * are only for screen readers.
 */
export function Integrations() {
  const seen = new Set<string>();
  const all: HomeIntegration[] = [];
  for (const g of homeIntegrations)
    for (const it of g.items) {
      const url = logoUrl(it.logo);
      if (seen.has(url)) continue;
      seen.add(url);
      all.push(it);
    }
  // Job boards first, then the tools, interleaved so the two kinds mix along the strip.
  const boards: HomeIntegration[] = homeSections.boards.items.map((b) => ({ name: b.name, logo: { icon: b.domain }, fill: true }));
  const mixed: HomeIntegration[] = [];
  for (let i = 0; i < Math.max(boards.length, all.length); i++) {
    if (boards[i]) mixed.push(boards[i]);
    if (all[i]) mixed.push(all[i]);
  }
  // Two centred rows, the second half a tile off the first (as in the reference). With an even count both rows have
  // the same length, so each moves a quarter tile the other way.
  const top = Math.ceil(mixed.length / 2);
  const rows = [mixed.slice(0, top), mixed.slice(top)];
  const even = rows[0].length === rows[1].length;
  const label = [`Job boards: ${boards.map((b) => b.name).join(', ')}`, ...homeIntegrations.map((g) => `${g.label}: ${g.items.map((i) => i.name).join(', ')}`)].join('. ');
  return (
    <Story id="integrations" story={homeStories.integrations} eyebrow="Integrations">
      <div role="img" aria-label={label} className="integration-rows mx-auto flex max-w-[1000px] flex-col items-center gap-(--gap)">
        {rows.map((row, r) => (
          <ul key={r} className="flex list-none p-0" style={even ? { transform: `translateX(calc((var(--tile) + var(--gap)) / ${r ? 4 : -4}))` } : undefined}>
            {row.map((it, i) => (
              <li key={it.name} className="flex items-center">
                {i > 0 && <span aria-hidden className="integration-bridge" />}
                <span className="flex size-(--tile) items-center justify-center rounded-[calc(var(--tile)*0.28)] bg-[#f2f0ec]">
                  <span className="flex items-center justify-center overflow-hidden" style={{ width: SCALE[it.size ?? ''] ?? '56%', height: SCALE[it.size ?? ''] ?? '56%' }}>
                    <BrandMark src={logoUrl(it.logo)} className={it.fill ? 'size-full rounded-[24%] object-cover' : 'size-full'} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </Story>
  );
}
