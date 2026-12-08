import { DemoStatic } from './DemoStatic';
import type { Demo } from '@/site/content/types';
import { ui } from '@/site/content/ui';
import { cn } from '@/site/lib/cn';
import type { Locale } from '@/site/lib/i18n';

/**
 * A product screen in a figure, "Fig. N - caption" below. Still on purpose (founder, 8 Dec 2026: designed screens
 * are never interactive, no scroll, no drag), so it is the server-rendered first state with no client island.
 */
export function LiveDemo({ locale, demo, figure, className }: { locale: Locale; demo: Demo; figure?: number; eager?: boolean; className?: string }) {
  const t = ui[locale];
  const caption = demo.caption && figure !== undefined ? `${t.figure} ${figure} - ${demo.caption}` : demo.caption;
  return (
    <figure className={cn('min-w-0', className)}>
      <div role="img" aria-label={demo.label}>
        <div inert className="pointer-events-none select-none">
          <DemoStatic demo={demo.key} />
        </div>
      </div>
      {caption && <figcaption className="mt-3 text-[13px] leading-snug text-stone-600">{caption}</figcaption>}
    </figure>
  );
}
