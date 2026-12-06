import type { AreaSlug } from '@/site/content/types';

/** Thin-line drawings on a 64 x 64 grid, in the ink colour of the parent. */
const DRAWINGS: Record<AreaSlug, React.ReactNode> = {
  // A magnifier.
  search: (
    <>
      <circle cx="28" cy="28" r="16" />
      <path d="M39.5 39.5L54 54" />
      <path d="M19 27a9 9 0 0 1 8-8" />
    </>
  ),
  // A paper plane in flight, with a dotted trail.
  apply: (
    <>
      <path d="M8 30L56 10L38 54L28 37Z" />
      <path d="M28 37L56 10" />
      <path d="M4 52C10 58 18 54 22 46" strokeDasharray="1 4.5" />
    </>
  ),
  // A microphone.
  process: (
    <>
      <rect x="24" y="8" width="16" height="28" rx="8" />
      <path d="M16 28a16 16 0 0 0 32 0" />
      <path d="M32 44V54M24 54H40" />
    </>
  ),
};

/**
 * Placeholder illustration of a product area: a magnifier for Search, a paper plane for Apply, a microphone for
 * Process. The founder will supply the final artwork; replace the drawings above and nothing else changes.
 */
export function AreaArt({ slug, className }: { slug: AreaSlug; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className}>
      {DRAWINGS[slug]}
    </svg>
  );
}
