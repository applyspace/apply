'use client';

import { useRef, useState, type ReactNode } from 'react';
import { animate, motion, useReducedMotion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { buttonStyles } from '@/site/components/ui/buttonStyles';
import { cn } from '@/site/lib/cn';

/** The same opening curve as the plan comparison of the app's onboarding. */
const EASE = [0.32, 0.72, 0, 1] as const;
const DURATION = 0.45;

/**
 * Scrolls the page so `el` sits just under the fixed header (the page's scroll-padding-top, site.css), in step with the
 * opening. The browser's own smooth scroll stops as soon as the page grows under it, which the opening table does on
 * every frame, so the scroll is driven frame by frame on the same curve; a wheel, touch or key stops it.
 */
function scrollUnderHeader(el: HTMLElement, reduce: boolean) {
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const to = window.scrollY + el.getBoundingClientRect().top - pad;
  if (reduce) return window.scrollTo({ top: to, behavior: 'instant' });
  const done = new AbortController();
  const scroll = animate(window.scrollY, to, {
    duration: DURATION,
    ease: EASE,
    onUpdate: (y) => window.scrollTo({ top: y, behavior: 'instant' }),
    onComplete: () => done.abort(),
  });
  const stop = () => {
    scroll.stop();
    done.abort();
  };
  for (const type of ['wheel', 'touchstart', 'keydown'] as const) window.addEventListener(type, stop, { passive: true, signal: done.signal });
}

/**
 * "See full plan comparison" (founder, 8 Dec 2026, from the app's onboarding plan step): a ghost button that opens or
 * closes the comparison table under it, in height and opacity. On opening, the button rises to just under the fixed
 * header, so the table opens in view and the button that closes it stays on screen. The table is rendered on the server
 * and stays in the page while closed (inert, so out of the tab order); reduced motion: no animation, no smooth scroll.
 */
export function ComparisonToggle({ show, hide, children }: { show: string; hide: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="mt-10">
      <div className="flex justify-center">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="plan-comparison"
          onClick={() => {
            setOpen(!open);
            // On the next frame, once the table has started to open.
            if (!open) requestAnimationFrame(() => ref.current && scrollUnderHeader(ref.current, reduce));
          }}
          className={buttonStyles('ghost', 'md')}
        >
          {open ? hide : show}
          <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={2} aria-hidden className={cn('transition-transform duration-300', open && 'rotate-180')} />
        </button>
      </div>
      <motion.div
        id="plan-comparison"
        className="overflow-hidden"
        initial={false}
        animate={open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
        transition={reduce ? { duration: 0 } : { duration: DURATION, ease: EASE }}
        inert={!open}
      >
        {children}
      </motion.div>
    </div>
  );
}
