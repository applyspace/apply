import Link from 'next/link';
import { DesktopNav } from './DesktopNav';
import { MobileMenu } from './MobileMenu';
import { NavPanel } from './NavPanel';
import { PLUME_PATH } from '@/site/components/ui/Plume';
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
  return {
    groups: [{ items: menu.entries.map((e) => ({ title: e.title, href: e.href ? internalHref(locale, e.href) : undefined, soon: e.soon })) }],
  };
}

/**
 * Art direction v4 header: a static band across the full width, no bar and no max width. Plume and "Apply" far left, navigation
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
    <header className="site-header">
      <Link href={localePath(locale, '/')} aria-label={t.homeLabel} className="site-brand">
        {/* The shared Plume is 350 x 205; this crop is stretched to the proportions of the founder's capture. */}
        <span className="site-plume">
          <svg aria-hidden viewBox="46 104 340 200" preserveAspectRatio="none">
            <filter id="plume-thin" x="-5%" y="-5%" width="110%" height="110%">
              <feMorphology operator="erode" radius="9" />
            </filter>
            <path fill="currentColor" d={PLUME_PATH} filter="url(#plume-thin)" />
          </svg>
        </span>
        <span aria-hidden className="site-brand-name font-wordmark">
          Apply
        </span>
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
  );
}
