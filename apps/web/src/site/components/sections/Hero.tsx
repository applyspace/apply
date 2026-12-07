import { CtaButton } from '@/site/components/ui/CtaButton';
import type { Cta } from '@/site/content/types';
import type { Locale } from '@/site/lib/i18n';

/** `wide`: aligned with the 1248px sections (like /product). `monoIntro`: the subtitle in Geist Mono, like the home lead (/pricing, founder 7 Dec 2026). */
export function Hero({ locale, heading, intro, ctas, align = 'center', placement = 'hero', wide = false, monoIntro = false }: { locale: Locale; heading: string; intro: string; ctas?: Cta[]; align?: 'center' | 'left'; placement?: string; wide?: boolean; monoIntro?: boolean }) {
  return (
    <section className={align === 'center' ? 'mx-auto max-w-3xl px-4 pt-16 text-center sm:px-6 sm:pt-24' : wide ? 'mx-auto w-full max-w-[1248px] px-4 pt-14 sm:px-6 sm:pt-20' : 'mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20'}>
      <h1 className="font-wordmark text-balance text-[40px] leading-[1.05] text-stone-950 sm:text-[60px]">{heading}</h1>
      <p className={`${align === 'center' ? 'mx-auto mt-5 max-w-xl' : 'mt-5 max-w-2xl'} text-pretty ${monoIntro ? 'home-lead font-mono' : 'text-lg text-stone-600'}`}>{intro}</p>
      {ctas?.length ? (
        <div className={align === 'center' ? 'mt-8 flex flex-wrap items-center justify-center gap-3' : 'mt-8 flex flex-wrap items-center gap-3'}>
          {ctas.map((cta, i) => (
            <CtaButton key={cta.label} cta={cta} locale={locale} placement={`${placement}-${i === 0 ? 'primary' : 'secondary'}`} variant={i === 0 ? 'primary' : 'secondary'} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
