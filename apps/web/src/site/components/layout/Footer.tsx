import Link from 'next/link';
import type { SiteSettings } from '@/site/content/types';
import { SoonBadge } from '@/site/components/home/SoonBadge';
import { ApplyLogo } from '@/site/components/ui/ApplyLogo';
import { ui } from '@/site/content/ui';
import { type Locale } from '@/site/lib/i18n';
import { downloadHref, internalHref } from '@/site/lib/links';

const linkCls = 'inline-flex min-h-7 items-center text-stone-950 underline decoration-transparent underline-offset-4 transition-colors hover:decoration-stone-400 focus-visible:rounded-sm';
const mutedCls = 'inline-flex min-h-7 items-center text-stone-500 transition-colors hover:text-stone-950 focus-visible:rounded-sm';
const headCls = 'text-[13px] text-stone-500';

/** No `href`: the page does not exist yet, so the entry shows as text with a "Soon" pill (as in the Resources menu). */
type FooterLink = { label: string; href?: string; external?: boolean; cta?: string };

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
        { label: t.footerWhatsNew },
        { label: t.footerPricing, href: internalHref(locale, '/pricing') },
        { label: t.footerDesktop, href: downloadHref(locale), external: true, cta: 'footer-download' },
      ],
      more: { label: t.footerExplore, href: internalHref(locale, '/features') },
    },
    {
      title: t.footerResources,
      links: [
        { label: t.footerGuides, href: internalHref(locale, '/resources') },
        { label: t.footerHelp },
        ...settings.social.map((s) => ({ label: s.label, href: s.url, external: true })),
        ...(settings.contactEmail ? [{ label: settings.contactEmail, href: `mailto:${settings.contactEmail}`, external: true }] : []),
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
    if (!l.href)
      return (
        <span className="inline-flex min-h-7 items-center gap-2 text-stone-950">
          {l.label}
          <SoonBadge label={t.soon} className="h-5 px-2 text-[11px]" />
        </span>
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
      <div className="mx-auto mt-16 flex max-w-page flex-wrap items-center gap-x-10 gap-y-2 text-sm text-stone-500 lg:justify-end">
        <span className="lg:mr-auto">{t.copyright(new Date().getFullYear())}</span>
        {/* Opened by SiteAnalyticsLoader (click delegation), so the footer stays server-rendered. */}
        <button type="button" data-cookie-settings className={mutedCls}>
          {t.cookieSettings}
        </button>
      </div>
    </footer>
  );
}
