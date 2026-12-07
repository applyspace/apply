import Link from 'next/link';
import { SoonBadge } from '@/site/components/home/SoonBadge';
import { AreaArt } from '@/site/components/ui/AreaArt';
import { FeatureIcon } from '@/site/components/ui/icons';
import type { NavListEntry, NavMenu } from '@/site/content/nav';
import type { ProductArea } from '@/site/content/types';
import type { Locale } from '@/site/lib/i18n';
import { internalHref } from '@/site/lib/links';
import { cn } from '@/site/lib/cn';

function Entry({ entry, locale, soon }: { entry: NavListEntry; locale: Locale; soon: string }) {
  const body = (
    <>
      <span className="site-menu-icon">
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
 * (Resources): one list of entries.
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
