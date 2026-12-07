import Link from 'next/link';
import { SoonBadge } from '@/site/components/home/SoonBadge';
import { AreaArt } from '@/site/components/ui/AreaArt';
import { CtaButton } from '@/site/components/ui/CtaButton';
import { FeatureIcon } from '@/site/components/ui/icons';
import { Plume } from '@/site/components/ui/Plume';
import { MenuArt } from './MenuArt';
import type { NavListEntry, NavMenu } from '@/site/content/nav';
import type { ProductArea } from '@/site/content/types';
import type { Locale } from '@/site/lib/i18n';
import { internalHref } from '@/site/lib/links';
import { cn } from '@/site/lib/cn';

function Entry({ entry, locale, soon, tile }: { entry: NavListEntry; locale: Locale; soon: string; tile?: number }) {
  const body = (
    <>
      <span className="site-menu-icon" data-tile={tile}>
        <FeatureIcon name={entry.icon} size={18} />
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[14px] leading-5 text-stone-950">
          {entry.title}
          {entry.soon && <SoonBadge label={soon} className="h-[18px] px-1.5 text-[10.5px]" />}
        </span>
        <span className="mt-0.5 block text-[13px] leading-[1.4] text-stone-500">{entry.text}</span>
      </span>
    </>
  );
  const cls = 'flex items-start gap-3 rounded-[14px] p-2.5';
  if (!entry.href) return <div className={cls}>{body}</div>;
  return (
    <Link href={internalHref(locale, entry.href)} className={cn(cls, 'site-menu-entry transition-colors focus-visible:outline-offset-0')}>
      {body}
    </Link>
  );
}

/**
 * Content of a header menu, rendered on the server and passed to DesktopNav. `cards` (Product): the label "Features"
 * top left, "All features" top right, then one card per product area: a soft colour wash with its drawing, its name and its first features. `list`
 * (Resources): one list of entries. `steps` (Product, founder 7 Dec 2026): four big blocks, Find, Apply, Track and
 * Prepare, each a title and one line, no featured card. `columns`: the v3 mega menu, four columns, a featured card and a footer link.
 */
export function NavPanel({
  menu,
  areas,
  locale,
  labels,
}: {
  menu: NavMenu;
  areas: ProductArea[];
  locale: Locale;
  labels: { soon: string };
}) {
  if (menu.kind === 'list') {
    return (
      <ul className="site-menu site-menu-list flex flex-col gap-0.5">
        {menu.entries.map((entry) => (
          <li key={entry.title}>
            <Entry entry={entry} locale={locale} soon={labels.soon} />
          </li>
        ))}
      </ul>
    );
  }

  if (menu.kind === 'steps') {
    return (
      <div className="site-menu site-menu-mega">
        <div className="site-menu-head-row flex items-center justify-between gap-6">
          {menu.footer && (
            <Link href={internalHref(locale, menu.footer.href)} className="site-menu-all">
              {menu.footer.label}
              <svg aria-hidden width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          )}
          {menu.whatsNew &&
            (menu.whatsNew.href ? (
              <Link href={internalHref(locale, menu.whatsNew.href)} className="site-menu-all">
                <span aria-hidden className="site-menu-new-dot" />
                {menu.whatsNew.title}
              </Link>
            ) : (
              <span className="site-menu-all">
                <span aria-hidden className="site-menu-new-dot" />
                {menu.whatsNew.title}
              </span>
            ))}
        </div>
        <ul className="site-menu-cards site-menu-cards-4">
          {menu.steps.map((step) => (
            <li key={step.title}>
              <Link href={internalHref(locale, step.href)} className="site-menu-card">
                <span className="site-menu-art" data-area={step.art}>
                  <MenuArt name={step.art} />
                </span>
                <span className="site-menu-title">
                  {step.title}
                  <svg aria-hidden width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
                <span className="site-menu-text">{step.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (menu.kind === 'columns') {
    return (
      <div className="site-menu site-menu-mega">
        <div className="flex gap-2">
          <div className="grid flex-1 grid-cols-4 gap-x-2 p-1">
            {menu.groups.map((group, gi) => (
              <div key={group.title}>
                <p className="site-menu-group">{group.title}</p>
                <ul className="flex flex-col gap-0.5">
                  {group.entries.map((entry) => (
                    <li key={entry.title}>
                      <Entry entry={entry} locale={locale} soon={labels.soon} tile={gi} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {menu.featured && (
            <aside className="site-menu-featured">
              <span className="flex size-11 items-center justify-center rounded-[13px] bg-white/85">
                <Plume className="h-auto w-6 text-stone-950" />
              </span>
              <p className="font-display mt-5 text-[26px] leading-[1.05] text-stone-950">{menu.featured.title}</p>
              <p className="mt-2 flex-1 text-[13px] leading-[1.45] text-stone-700">{menu.featured.text}</p>
              <CtaButton
                cta={{ label: menu.featured.cta, href: menu.featured.href, kind: menu.featured.kind }}
                locale={locale}
                placement="nav-featured"
                className="mt-5 h-10 w-full px-4 text-[14px]"
              />
            </aside>
          )}
        </div>
        {menu.footer && (
          <div className="site-menu-foot">
            <Link href={internalHref(locale, menu.footer.href)} className="site-menu-footlink">
              {menu.footer.label}
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="site-menu">
      <div className="site-menu-head">
        <p className="site-menu-label">{menu.label}</p>
        <Link href={internalHref(locale, menu.cta.href)} className="site-menu-cta">
          {menu.cta.label}
          <svg aria-hidden width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
      <ul className="site-menu-cards">
        {areas.map((area) => (
          <li key={area.slug}>
            <Link href={internalHref(locale, `/${area.slug}`)} className="site-menu-card">
              <span className="site-menu-art" data-area={area.slug}>
                <span className="site-menu-chip">
                  <AreaArt slug={area.slug} />
                </span>
              </span>
              <span className="site-menu-title">
                {area.title}
                <svg aria-hidden width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
              <span className="site-menu-text">{area.features.slice(0, 3).map((f) => f.title).join(', ')}…</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
