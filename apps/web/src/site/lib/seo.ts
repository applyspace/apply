import type { Metadata } from 'next';
import { SITE_URL, isIndexable } from './env';
import { hreflang, locales, type Locale } from './i18n';
import { siteUrl } from './links';
import { SOCIAL_CARD_PATH, SOCIAL_CARD_SIZE } from './socialCard';

type PageMeta = {
  locale: Locale;
  /** Path without locale prefix, e.g. `/pricing`. */
  path: string;
  /** Page title; the site name is appended by the root template unless `absoluteTitle`. */
  title: string;
  description: string;
  absoluteTitle?: boolean;
  noindex?: boolean;
  ogImageUrl?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
};

/** The page's own image when an editor set one, otherwise the website's share card. */
export function ogImage(override?: string) {
  return override || `${SITE_URL}${SOCIAL_CARD_PATH}`;
}

export function buildMetadata(m: PageMeta): Metadata {
  const url = siteUrl(m.locale, m.path);
  const image = ogImage(m.ogImageUrl);
  const languages: Record<string, string> = {};
  for (const l of locales) languages[hreflang[l]] = siteUrl(l, m.path);
  languages['x-default'] = siteUrl('en', m.path);
  const index = isIndexable && !m.noindex;
  // Shared cards carry the same "<page> | Apply" title as the browser tab.
  const full = m.absoluteTitle ? m.title : `${m.title} | Apply`;

  return {
    title: m.absoluteTitle ? { absolute: m.title } : m.title,
    description: m.description,
    alternates: { canonical: url, languages },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: m.type ?? 'website',
      url,
      siteName: 'Apply',
      title: full,
      description: m.description,
      locale: m.locale,
      images: [m.ogImageUrl ? { url: image, alt: full } : { url: image, ...SOCIAL_CARD_SIZE, alt: full }],
      ...(m.type === 'article' ? { publishedTime: m.publishedTime, modifiedTime: m.modifiedTime } : {}),
    },
    twitter: { card: 'summary_large_image', title: full, description: m.description, images: [image] },
  };
}
