import Link from 'next/link';
import { buttonStyles } from './buttonStyles';
import { AppleLogo } from './AppleLogo';
import type { Cta } from '@/site/content/types';
import type { Locale } from '@/site/lib/i18n';
import { ctaHref } from '@/site/lib/links';
import { DownloadButton } from './DownloadButton';

/**
 * A CMS call to action as a button: internal pages through next/link, app and download links as plain anchors.
 * `data-cta` names the placement for the click event (SiteAnalytics, after consent).
 */
export function CtaButton({ cta, locale, placement, variant = 'primary', className }: { cta: Cta; locale: Locale; placement: string; variant?: 'primary' | 'secondary'; className?: string }) {
  const href = ctaHref(cta, locale, placement);
  const cls = buttonStyles(variant, 'lg', className);
  const label = (
    <>
      {cta.kind === 'download' && <AppleLogo />}
      {cta.label}
    </>
  );
  if (cta.kind === 'download') {
    return (
      <DownloadButton cta={placement} className={cls} align="start">
        {label}
      </DownloadButton>
    );
  }
  if (cta.kind === 'internal' || !cta.kind) {
    return (
      <Link href={href} className={cls} data-cta={placement}>
        {label}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} data-cta={placement}>
      {label}
    </a>
  );
}
