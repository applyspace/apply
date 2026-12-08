import { BrandMark, Story } from './Story';
import { brandAssetUrl, brandIconUrl, brandLogoMarkUrl, brandSymbolUrl } from '@/lib/brandfetch';
import type { BrandLogo, HomeIntegration } from '@/site/content/home';
import { homeIntegrations, homeSections, homeStories } from '@/site/content/home';

const logoUrl = (l: BrandLogo) =>
  'src' in l ? l.src : 'icon' in l ? brandIconUrl(l.icon) : 'symbol' in l ? brandSymbolUrl(l.symbol) : 'logo' in l ? brandLogoMarkUrl(l.logo) : brandAssetUrl(l.brand, l.asset);

/** Logos whose mark sits small in its file are drawn bigger (same hints as before: size-12, size-14). */
const SCALE: Record<string, string> = { 'size-12': '114%', 'size-14': '132%' };

/**
 * Each icon's tilt in degrees and its small vertical shift (a share of the icon), in order. A fixed list, not
 * random, so the server and the browser draw the same row.
 */
const TILT: [number, number][] = [
  [-5, 0.03],
  [3, -0.04],
  [-2, 0.01],
  [6, -0.02],
  [-4, 0.04],
  [2, -0.01],
  [-6, 0.02],
  [4, -0.03],
  [-3, 0.02],
  [5, -0.02],
];

/**
 * Connections (founder, 8 Dec 2026): the brand icons alone, in one row with even gaps, each tilted a little
 * (`.integration-icon` in site.css). No tiles, no shadows, no animation, no overlap. Job boards and tools mix in the
 * row. Every product appears once (Outlook stands for mail and calendar). The names are only for screen readers.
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
  // LinkedIn, then mail, calendar, docs and AI: ten icons, one row (two rows of five on phones).
  const boards: HomeIntegration[] = homeSections.boards.items.filter((b) => b.name === 'LinkedIn').map((b) => ({ name: b.name, logo: { icon: b.domain }, fill: true }));
  const mixed: HomeIntegration[] = [...boards, ...all];
  const label = [`Job boards: ${boards.map((b) => b.name).join(', ')}`, ...homeIntegrations.map((g) => `${g.label}: ${g.items.map((i) => i.name).join(', ')}`)].join('. ');
  return (
    <Story id="connections" story={homeStories.integrations} eyebrow="Connections">
      <ul role="img" aria-label={label} className="integration-group mx-auto flex list-none justify-center p-0">
        {mixed.map((it, i) => (
          <li
            key={it.name}
            className="integration-icon flex size-(--icon) shrink-0 items-center justify-center"
            style={{ ['--r' as string]: `${TILT[i % TILT.length][0]}deg`, ['--y' as string]: TILT[i % TILT.length][1] }}
          >
            <span className="flex shrink-0 items-center justify-center" style={{ width: SCALE[it.size ?? ''] ?? '100%', height: SCALE[it.size ?? ''] ?? '100%' }}>
              <BrandMark src={logoUrl(it.logo)} className={it.fill ? 'size-full rounded-[24%] object-cover' : 'size-full'} />
            </span>
          </li>
        ))}
      </ul>
    </Story>
  );
}
