import Link from 'next/link';
import type { SiteSettings } from '@/site/content/types';
import { ApplyLogo } from '@/site/components/ui/ApplyLogo';
import { FeatureIcon } from '@/site/components/ui/icons';
import { ui } from '@/site/content/ui';
import { type Locale } from '@/site/lib/i18n';
import { downloadHref, internalHref } from '@/site/lib/links';
import { DownloadButton } from '@/site/components/ui/DownloadButton';

/** On hover, the header's soft pill rather than an underline (.site-hover-pill, 8 Dec 2026). */
const linkCls = 'site-hover-pill inline-flex min-h-7 items-center text-stone-950 focus-visible:rounded-sm';
/** Footer grey: a mauve grey drawn from the plum of the logo (founder, 7 Dec 2026), one step darker for AA (4.5:1) on
 * the page background (8 Dec 2026). */
const muted = 'text-[#7a6a75]';
const mutedCls = `inline-flex min-h-7 items-center ${muted} transition-colors hover:text-stone-950 focus-visible:rounded-sm`;
const headCls = `text-[13px] ${muted}`;

/** No `href`: the page does not exist yet, so the entry shows as plain text (no Soon badges for now, founder 7 Dec 2026). */
type FooterLink = { label: string; href?: string; external?: boolean; cta?: string; download?: boolean };

/**
 * Footer modelled on Notion's (founder, 7 Dec 2026): the Apply logo top left with the tagline in the display serif
 * under it, link columns on the right with quiet grey headings, then a bottom row with the copyright and the cookie
 * settings. The logo is the founder's file, never recoloured.
 */
export function Footer({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  const t = ui[locale];
  const columns: { title: string; links: FooterLink[]; more?: FooterLink }[] = [
    {
      title: t.footerProduct,
      links: [
        { label: t.footerFeatures, href: internalHref(locale, '/product') },
        { label: t.footerConnections, href: internalHref(locale, '/product#connections') },
        { label: t.footerWhatsNew, href: internalHref(locale, '/releases') },
        { label: t.footerPricing, href: internalHref(locale, '/pricing') },
        { label: t.footerDesktop, href: downloadHref(locale), external: true, cta: 'footer-download', download: true },
      ],
      more: { label: t.footerExplore, href: internalHref(locale, '/features') },
    },
    {
      title: t.footerResources,
      links: [
        { label: t.footerGuides, href: internalHref(locale, '/guides') },
        { label: t.footerHelp, href: internalHref(locale, '/help-center') },
        // No support contact in the footer (founder, 8 Dec 2026).
        ...settings.social.map((s) => ({ label: s.label, href: s.url, external: true })),
      ],
    },
    {
      title: t.footerLegal,
      links: [
        { label: t.privacy, href: internalHref(locale, '/privacy') },
        { label: t.terms, href: internalHref(locale, '/terms') },
      ],
    },
  ];

  const renderLink = (l: FooterLink, cls: string, arrow = false) => {
    const body = (
      <>
        {l.label}
        {arrow && <span aria-hidden className="ml-1.5">→</span>}
      </>
    );
    if (l.download)
      return (
        <DownloadButton cta={l.cta ?? 'footer-download'} className={`${cls} cursor-pointer`} align="start">
          {body}
        </DownloadButton>
      );
    if (!l.href)
      return (
        <span className="inline-flex min-h-7 items-center text-stone-950">{l.label}</span>
      );
    return l.external ? (
      <a href={l.href} className={cls} data-cta={l.cta}>
        {body}
      </a>
    ) : (
      <Link href={l.href} className={cls}>
        {body}
      </Link>
    );
  };

  return (
    <footer className="relative px-(--gutter) pb-24 pt-24 sm:pt-32">
      <nav aria-label={t.footerNav} className="mx-auto grid max-w-page gap-12 text-sm lg:grid-cols-[1fr_auto] lg:gap-16">
        <div className="flex flex-col justify-between gap-10">
          <Link href={internalHref(locale, '/')} aria-label={t.homeLabel} className="self-start focus-visible:rounded-sm">
            <ApplyLogo className="h-auto w-[104px]" />
          </Link>
          <p className="font-display text-[22px] leading-[1.25] text-stone-950">
            {t.footerTagline[0]}
            <br />
            {t.footerTagline[1]}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-3 lg:gap-x-16">
          {columns.map((col) => (
            <div key={col.title} className="flex min-w-[140px] flex-col gap-2">
              <h2 className={headCls}>{col.title}</h2>
              <ul className="flex flex-col gap-0.5">
                {col.links.map((l) => (
                  <li key={l.label}>{renderLink(l, linkCls)}</li>
                ))}
              </ul>
              {col.more && <div className="mt-2">{renderLink(col.more, mutedCls, true)}</div>}
            </div>
          ))}
        </div>
      </nav>
      <div className={`mx-auto mt-16 flex max-w-page flex-wrap items-center gap-x-8 gap-y-4 text-sm tracking-[-0.02em] ${muted}`}>
        <span className="mr-auto">{t.copyright(new Date().getFullYear())}</span>
        {/* Opened by SiteAnalyticsLoader (click delegation), so the footer stays server-rendered. */}
        <button type="button" data-cookie-settings className={mutedCls}>
          {t.cookieSettings}
        </button>
        {/* Language picker (founder, 7 Dec 2026, Notion-style pill). English is the only locale for now, so French is
            listed but disabled; wire the change to localePath() when a second locale ships. */}
        <label className="relative inline-flex h-10 items-center rounded-full border border-stone-200 bg-white text-stone-950 transition-colors hover:border-stone-300">
          <span className="sr-only">{t.language}</span>
          <FeatureIcon name="translate" size={17} className="pointer-events-none absolute left-3.5 text-stone-950" />
          <select defaultValue={locale} className="h-full cursor-pointer appearance-none rounded-full bg-transparent pr-9 pl-10 [field-sizing:content] text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-stone-300">
            <option value="en">English</option>
            <option value="fr" disabled>
              Français
            </option>
          </select>
          <FeatureIcon name="chevronDown" size={15} className="pointer-events-none absolute right-3.5 text-stone-500" />
        </label>
      </div>
    </footer>
  );
}
