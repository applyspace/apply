import type { Locale } from './i18n';
import { sanityFetch, sanityImageUrl } from './sanity';
import * as fallback from '@/site/content/fallback';
import type { Feature, ImageRef, PageContent, PageSlug, PricingPlan, ProductArea, Resource, SiteSettings } from '@/site/content/types';
import type { PortableTextBlock } from '@portabletext/react';

/**
 * Content access layer. Sanity holds only what is worth editing outside the code: the guides (founder, 8 Dec 2026:
 * "store only what is useful"). Navigation, pages, features and plans live in `content/` and are read from there.
 * `locale` is passed through for the day content carries a language; only `en` exists today.
 */

type SanityImage = { asset?: { _ref?: string }; alt?: string; _type?: string } | null;

function toImage(img: SanityImage, fallbackAlt = ''): ImageRef | undefined {
  if (!img?.asset) return undefined;
  const url = sanityImageUrl(img);
  if (!url) return undefined;
  return { url, alt: img.alt || fallbackAlt };
}

export async function getSiteSettings(locale: Locale): Promise<SiteSettings> {
  void locale;
  return fallback.settings;
}

export async function getPage(slug: PageSlug, locale: Locale): Promise<PageContent> {
  void locale;
  return fallback.pages[slug];
}

export async function getFeatures(locale: Locale): Promise<Feature[]> {
  void locale;
  return fallback.features;
}

export async function getPlans(locale: Locale): Promise<PricingPlan[]> {
  void locale;
  return fallback.plans;
}

const RESOURCE_FIELDS = `
  "slug": slug.current, title, excerpt, category, publishedAt, updatedAt, author,
  cover, body,
  "seo": {"title": seoTitle, "description": seoDescription, "noindex": noindex}
`;

type SanityResource = Omit<Resource, 'cover' | 'readingMinutes' | 'body'> & { cover?: SanityImage; body?: PortableTextBlock[] };

function readingMinutes(body: PortableTextBlock[]): number {
  const words = body
    .flatMap((b) => ((b as { children?: { text?: string }[] }).children ?? []).map((c) => c.text ?? ''))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function mapResource(d: SanityResource): Resource {
  const body = d.body ?? [];
  return { ...d, body, cover: toImage(d.cover ?? null, d.title), readingMinutes: readingMinutes(body), author: d.author || 'The Apply team' };
}

export async function getResources(locale: Locale): Promise<Resource[]> {
  const docs = await sanityFetch<SanityResource[] | null>(
    `*[_type == "resource" && language == $locale && defined(slug.current)] | order(publishedAt desc){${RESOURCE_FIELDS}}`,
    { locale },
  );
  if (!docs?.length) return fallback.resources;
  return docs.map(mapResource);
}

export async function getResource(slug: string, locale: Locale): Promise<Resource | null> {
  const doc = await sanityFetch<SanityResource | null>(
    `*[_type == "resource" && language == $locale && slug.current == $slug][0]{${RESOURCE_FIELDS}}`,
    { slug, locale },
  );
  if (doc) return mapResource(doc);
  return fallback.resources.find((r) => r.slug === slug) ?? null;
}

/**
 * The product areas (Search, Apply, Process) and their features: the cards of the Features menu and the pages /search,
 * /apply, /process and /features. Not modelled in Sanity yet: the list lives in content/fallback/areas.ts.
 */
export async function getAreas(locale: Locale): Promise<ProductArea[]> {
  void locale;
  return fallback.areas;
}
