import { BrandMark, Story } from './Story';
import { brandAssetUrl, brandIconUrl, brandLogoMarkUrl, brandSymbolUrl } from '@/lib/brandfetch';
import type { BrandLogo, HomeIntegration } from '@/site/content/home';
import { homeIntegrations, homeSections, homeStories } from '@/site/content/home';

const logoUrl = (l: BrandLogo) =>
  'icon' in l ? brandIconUrl(l.icon) : 'symbol' in l ? brandSymbolUrl(l.symbol) : 'logo' in l ? brandLogoMarkUrl(l.logo) : brandAssetUrl(l.brand, l.asset);

/** Logos whose mark sits small in its file get a bigger box (same hints as before: size-12, size-14). */
const SCALE: Record<string, string> = { 'size-12': '64%', 'size-14': '74%' };

/**
 * Connections (founder, 8 Dec 2026): the logos on soft tiles, held together as one tight group, nothing joining
 * them (no bridges, no offset rows). Job boards and tools mix in the group. Every product appears once (Outlook
 * stands for mail and calendar). The names are only for screen readers.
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
  const label = [`Job boards: ${boards.map((b) => b.name).join(', ')}`, ...homeIntegrations.map((g) => `${g.label}: ${g.items.map((i) => i.name).join(', ')}`)].join('. ');
  return (
    <Story id="connections" story={homeStories.integrations} eyebrow="Connections">
      <ul role="img" aria-label={label} className="integration-group mx-auto flex list-none flex-wrap justify-center gap-(--gap) p-0">
        {mixed.map((it) => (
          <li key={it.name} className="flex size-(--tile) items-center justify-center rounded-[calc(var(--tile)*0.28)] bg-[#f2f0ec]">
            <span className="flex items-center justify-center overflow-hidden" style={{ width: SCALE[it.size ?? ''] ?? '56%', height: SCALE[it.size ?? ''] ?? '56%' }}>
              <BrandMark src={logoUrl(it.logo)} className={it.fill ? 'size-full rounded-[24%] object-cover' : 'size-full'} />
            </span>
          </li>
        ))}
      </ul>
    </Story>
  );
}
