/** Shared class names of the website sections (12-column grid, 1200px content, 8px rhythm). */
export const wrap = 'mx-auto w-full max-w-[1248px] px-4 sm:px-6';
/** The width of /pricing: the plan cards, "Plans and features" and the FAQ share one left edge (8 Dec 2026). */
export const wrapPlans = 'mx-auto w-full max-w-[1280px] px-4 sm:px-6';
/** Plain section: space above only, so consecutive sections never double their padding. */
export const sectionTop = 'pt-20 sm:pt-32';
/** Tinted band (stone-100 with 1.6px top and bottom borders). */
export const band = 'mt-20 border-y border-stone-200 bg-stone-100 py-20 sm:mt-32 sm:py-28';
export const h2 = 'font-display text-balance text-[30px] leading-[1.1] text-stone-950 sm:text-[44px]';
export const h3 = 'text-xl font-semibold leading-[1.3] tracking-tight text-stone-950 sm:text-[22px]';
export const eyebrow = 'text-[13px] font-medium uppercase leading-[1.4] tracking-[0.06em] text-stone-500';
export const body = 'text-pretty text-base leading-[1.6] text-stone-600 sm:text-[17px]';
/** Standalone links ("Compare plans →"): no underline, the footer's soft pill on hover, 28px tall inside the 44px
 * touch target (8 Dec 2026). */
export const textLink =
  'site-hover-pill inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-stone-950 [--pill-y:8px]';
