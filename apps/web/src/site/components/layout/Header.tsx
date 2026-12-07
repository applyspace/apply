import Link from 'next/link';
import { DesktopNav } from './DesktopNav';
import { MobileMenu } from './MobileMenu';
import { NavPanel } from './NavPanel';
import { ScrollFlag } from './ScrollFlag';
import { ApplyLogo } from '@/site/components/ui/ApplyLogo';
import { navMenus, type NavMenu } from '@/site/content/nav';
import type { ProductArea, SiteSettings } from '@/site/content/types';
import { ui } from '@/site/content/ui';
import { getAreas } from '@/site/lib/content';
import { localePath, type Locale } from '@/site/lib/i18n';
import { appHref, internalHref } from '@/site/lib/links';

/** The same menu as plain data for the phone accordion (a client component: no JSX, no icons). */
function mobileMenu(menu: NavMenu, areas: ProductArea[], locale: Locale) {
  if (menu.kind === 'cards') {
    return {
      groups: [{ title: menu.label, items: areas.map((a) => ({ title: a.title, href: internalHref(locale, `/${a.slug}`) })) }],
      footer: { label: menu.cta.label, href: internalHref(locale, menu.cta.href) },
    };
  }
  if (menu.kind === 'steps') {
    return {
      groups: [
        {
          items: [
            ...menu.steps.map((st) => ({ title: st.title, href: internalHref(locale, st.href) })),
            ...(menu.whatsNew?.href ? [{ title: menu.whatsNew.title, href: internalHref(locale, menu.whatsNew.href) }] : []),
          ],
        },
      ],
      footer: menu.footer ? { label: menu.footer.label, href: internalHref(locale, menu.footer.href) } : undefined,
    };
  }
  if (menu.kind === 'columns') {
    return {
      groups: menu.groups.map((g) => ({
        title: g.title,
        items: g.entries.map((e) => ({ title: e.title, href: e.href ? internalHref(locale, e.href) : undefined, soon: e.soon })),
      })),
      footer: menu.footer ? { label: menu.footer.label, href: internalHref(locale, menu.footer.href) } : undefined,
    };
  }
  return {
    groups: [{ items: menu.entries.map((e) => ({ title: e.title, href: e.href ? internalHref(locale, e.href) : undefined, soon: e.soon })) }],
  };
}

/**
 * Art direction v4 header: a band across the full width, no max width. It stays at the top, and once the page scrolls
 * it tightens into a bar with a frosted background (founder, 7 Dec 2026). Plume and "Apply" far left, navigation
 * in the centre (Product opens the Features card, Resources a list), "Sign in" and the pill far right, all on one
 * horizontal axis (`.site-header` in site.css). Phones get the plume and a burger menu with the same groups as an
 * accordion.
 */
export async function Header({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  const t = ui[locale];
  const menus = navMenus[locale];
  const areas = await getAreas(locale);
  const signIn = appHref('/login', 'header-sign-in');
  const start = appHref('/login', 'header-start');

  const items = settings.nav.map((n) => ({
    key: n.href.replace(/[^a-z]/g, '') || 'home',
    label: n.label,
    href: internalHref(locale, n.href),
    menu: menus[n.href],
  }));

  return (
    <>
      <div aria-hidden className="site-header-spacer" />
      <ScrollFlag />
      <header className="site-header">
        <Link href={localePath(locale, '/')} aria-label={t.homeLabel} className="site-brand">
          <ApplyLogo className="site-logo" />
        </Link>

        <DesktopNav
          label={t.mainNav}
          items={items.map(({ key, label, href, menu }) => ({
            key,
            label,
            href,
            kind: menu?.kind,
            panel: menu ? <NavPanel menu={menu} areas={areas} locale={locale} labels={{ soon: t.soon }} /> : undefined,
          }))}
        />

        <div className="site-header-right">
          <a href={signIn} className="site-signin">
            {t.signIn}
          </a>
          <a href={start} className="site-pill">
            {t.startFree}
          </a>
        </div>

        <MobileMenu
          nav={items.map(({ key, label, href, menu }) => ({ key, label, href, ...(menu && mobileMenu(menu, areas, locale)) }))}
          signInHref={signIn}
          startHref={start}
          labels={{ menu: t.menu, close: t.closeMenu, signIn: t.signIn, start: t.startFree, nav: t.mainNav, soon: t.soon }}
        />
      </header>
    </>
  );
}
