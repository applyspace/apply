import localFont from 'next/font/local';

/*
 * Website fonts, self-hosted. Geist, Geist Mono and Fraunces come from the npm packages already installed (geist, @fontsource-variable/fraunces; SIL OFL): the
 * same families as Google Fonts, without a network fetch at build time. Exposure (205TF) is the woff2 delivered with the Web licence, kept in ../fonts.
 * Geist ships only SemiBold 600 and Bold 700 (every text is 600). Geist Mono is loaded in Medium 500 only (nav and small labels, art direction v4).
 * Exposure has a single weight (wordmark and v4 titles). Fraunces is the italic variable font with its wght, opsz, SOFT and WONK axes (v3 titles).
 */
export const geist = localFont({
  src: [
    { path: '../../../node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../../../node_modules/geist/dist/fonts/geist-sans/Geist-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-geist-sans',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
});

export const geistMono = localFont({
  src: [{ path: '../../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Medium.woff2', weight: '500', style: 'normal' }],
  variable: '--font-geist-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
});

export const exposure = localFont({
  src: [{ path: '../fonts/205TF-Exposure-1pjchWZL.woff2', weight: '400', style: 'normal' }],
  variable: '--font-exposure',
  display: 'swap',
  fallback: ['ui-serif', 'Georgia', 'serif'],
});

export const fraunces = localFont({
  src: [{ path: '../../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2', weight: '100 900', style: 'italic' }],
  variable: '--font-fraunces',
  display: 'swap',
  fallback: ['ui-serif', 'Georgia', 'serif'],
});
