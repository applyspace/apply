import { brandAssetUrl, brandLogoMarkUrl, brandSymbolUrl } from '@/lib/brandfetch';

// Google products are assets of the google.com brand in Brandfetch (same marks as the home's Integrations section).
const google = (asset: string) => brandAssetUrl('id6O2oGzv-', asset);

/**
 * Logos next to the features that connect to an outside account (founder, 8 Dec 2026, as in the app's onboarding):
 * only the services Apply really integrates with. Matched on the feature text, so Sanity copy keeps working. Used by
 * the plan cards and the plan comparison of /pricing.
 */
const FEATURE_LOGOS: { match: RegExp; logos: { name: string; src: string }[] }[] = [
  {
    match: /^AI (integrations|connections)/i,
    logos: [
      { name: 'Claude', src: brandSymbolUrl('claude.ai') },
      { name: 'ChatGPT', src: brandSymbolUrl('openai.com') },
      { name: 'Gemini', src: google('idYgLxDNTi') },
    ],
  },
  {
    match: /^Reply tracking/i,
    logos: [
      { name: 'Gmail', src: google('idBP5ltu-a') },
      { name: 'Outlook', src: brandLogoMarkUrl('outlook.com') },
    ],
  },
  {
    match: /calendar sync/i,
    logos: [
      { name: 'Google Calendar', src: google('idMX2_OMSc') },
      { name: 'Outlook', src: brandLogoMarkUrl('outlook.com') },
    ],
  },
];

/** A plan feature's name, followed by the logos of the services it connects to when it has some. */
export function FeatureName({ feature }: { feature: string }) {
  const logos = FEATURE_LOGOS.find((l) => l.match.test(feature))?.logos;
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
      {/* The logos name the services, so the list in brackets goes (it stays for screen readers). */}
      {logos ? feature.replace(/\s*\(.*\)\s*$/, '') : feature}
      {logos && (
        // The first logo on top, the next ones tucked behind it; a hairline, no white ring (founder, 8 Dec 2026).
        <span className="isolate flex -space-x-1.5" role="img" aria-label={logos.map((l) => l.name).join(', ')}>
          {logos.map((l, i) => (
            <span
              key={l.name}
              className="relative flex size-6 items-center justify-center overflow-hidden rounded-full bg-white outline-1 -outline-offset-1 outline-stone-900/10"
              style={{ zIndex: logos.length - i }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny brand mark from Brandfetch's CDN, never recoloured */}
              <img src={l.src} alt="" loading="lazy" decoding="async" className="size-4 object-contain" />
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
