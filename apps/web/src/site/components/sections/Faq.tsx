import Link from 'next/link';
import { h2, sectionTop, textLink, wrapPlans } from './styles';
import { FaqList } from './FaqList';
import { JsonLd } from '@/site/components/seo/JsonLd';
import type { Section } from '@/site/content/types';
import { cn } from '@/site/lib/cn';
import type { Locale } from '@/site/lib/i18n';
import { faqLd } from '@/site/lib/jsonld';
import { internalHref } from '@/site/lib/links';

/** FAQ: an animated accordion (FaqList), plus FAQPage JSON-LD with every answer. As wide as the plans above it on /pricing. */
export function Faq({ locale, section }: { locale: Locale; section: Extract<Section, { type: 'faq' }> }) {
  return (
    <section id="faq" className={cn(wrapPlans, sectionTop)}>
      <JsonLd data={faqLd(section.items)} />
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4">
          <h2 className={h2}>{section.title}</h2>
          {section.link && (
            <p className="mt-6">
              <Link href={internalHref(locale, section.link.href)} className={textLink}>
                {section.link.label}
                <span aria-hidden>→</span>
              </Link>
            </p>
          )}
        </div>
        <div className="lg:col-span-8">
          <FaqList items={section.items} />
        </div>
      </div>
    </section>
  );
}
