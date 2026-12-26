import { AlphaForm } from './AlphaForm';
import { ui } from '@/site/content/ui';
import type { Locale } from '@/site/lib/i18n';
import { internalHref } from '@/site/lib/links';

/** AlphaForm with its copy. Functions cannot cross to the client: the sentence goes as the text around the address. */
export function AlphaField({ locale, placement, anchor }: { locale: Locale; placement: 'hero' | 'closing'; anchor?: boolean }) {
  const { joined, ...labels } = ui[locale].alpha;
  const [joinedBefore, joinedAfter] = joined('\n').split('\n');
  return <AlphaForm labels={{ ...labels, joinedBefore, joinedAfter }} privacyHref={internalHref(locale, '/privacy')} placement={placement} anchor={anchor} />;
}
