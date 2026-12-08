import localFont from 'next/font/local';

/*
 * Apply fonts, self-hosted, shared by the website and the app root layouts (design system, 8 Dec 2026). Website fonts: Geist and Geist Mono come from the npm package already installed (geist; SIL OFL): the
 * same families as Google Fonts, without a network fetch at build time. Exposure (205TF) is the woff2 delivered with the Web licence, kept in ../fonts.
 * Geist ships SemiBold 600 and Bold 700 (every text is 600), plus Medium 500 for quiet secondary lines in mockups. Geist Mono is loaded in Medium 500 only (nav and small labels, art direction v4).
 * Exposure has a single weight (wordmark and v4 titles).
 */
export const geist = localFont({
  src: [
    // Medium 500 only for quiet secondary lines in mockups (founder, 8 Dec 2026), used as [font-weight:500].
    { path: '../../node_modules/geist/dist/fonts/geist-sans/Geist-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../../node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../../node_modules/geist/dist/fonts/geist-sans/Geist-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-geist-sans',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
});

export const geistMono = localFont({
  src: [{ path: '../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Medium.woff2', weight: '500', style: 'normal' }],
  variable: '--font-geist-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
});

export const exposure = localFont({
  src: [{ path: '../site/fonts/205TF-Exposure-1pjchWZL.woff2', weight: '400', style: 'normal' }],
  variable: '--font-exposure',
  display: 'swap',
  fallback: ['ui-serif', 'Georgia', 'serif'],
});


/* App text: the variable Geist (every weight, the app's body text is Regular 400), under the same CSS variable as the
 * website's Geist so tokens.css reads one name. The website keeps its three static weights above. */
export const geistApp = localFont({
  src: [{ path: '../../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-geist-sans',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
});
