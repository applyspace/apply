import { AppArt } from './AppArt';
import { SoonBadge } from './SoonBadge';
import { CtaButton } from '@/site/components/ui/CtaButton';
import { homeSections } from '@/site/content/home';
import type { Locale } from '@/site/lib/i18n';
import { APP_WASH } from '@/site/lib/wash';

/**
 * The apps (founder, 7 Dec 2026, from the v3 home): desktop app, mobile app and Chrome extension, each with a small
 * piece of the product (AppArt, founder 8 Dec 2026) on its own pale wash (`APP_WASH`, `.wash-*` in site.css).
 */
export function Apps({ locale, soon }: { locale: Locale; soon: string }) {
  const apps = homeSections.apps;
  return (
    <section id="apps" aria-labelledby="apps-title" className="px-(--gutter) pt-(--section-home) pb-(--section-xl)">
      <div className="mx-auto max-w-page">
        <p className="mb-5 text-center font-mono text-xs font-medium tracking-[0.12em] text-stone-600 uppercase">Apps</p>
        <h2 id="apps-title" className="home-story-title font-display text-center text-stone-950">
          {apps.title[0]}
          <br />
          {apps.title[1]}
        </h2>
        <ul className="mx-auto mt-12 grid max-w-[1120px] gap-4 sm:mt-16 md:grid-cols-3">
          {apps.items.map((app) => (
            <li key={app.key} className="flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white">
              <div className={`home-app-art ${APP_WASH[app.key]}`}>
                <AppArt name={app.key} />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-xl tracking-tight text-stone-950">{app.title}</h3>
                  {app.soon && <SoonBadge label={soon} />}
                </div>
                <p className="text-body mt-2 flex-1 leading-[1.55] text-pretty text-stone-600">{app.text}</p>
                <CtaButton cta={app.cta} locale={locale} placement={`apps-${app.key}`} variant={app.soon ? 'secondary' : 'primary'} className="mt-6 self-start" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
