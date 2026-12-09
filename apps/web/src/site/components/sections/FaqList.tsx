'use client';

import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/site/lib/cn';
import { track } from '@/site/lib/track';

type Item = { question: string; answer: string };

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * FAQ accordion (founder, 8 Dec 2026): questions in Geist Mono, answers open with a height and fade animation
 * (motion), the plus turns into a cross. One question open at a time. Reduced motion: no animation.
 */
export function FaqList({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const base = useId();
  return (
    <div className="border-t border-stone-200">
      {items.map((it, i) => {
        const on = open === i;
        const id = `${base}-${i}`;
        return (
          <div key={it.question} className="border-b border-stone-200">
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={id}
                onClick={() => {
                  if (!on) track('faq_opened', { question: it.question, question_index: i + 1 });
                  setOpen(on ? null : i);
                }}
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-[18px] text-left font-mono text-[15px] leading-[1.45] [font-weight:500] text-stone-800 transition-colors hover:text-stone-950"
              >
                {it.question}
                <motion.span
                  aria-hidden
                  animate={{ rotate: on ? 45 : 0 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE }}
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-full text-stone-500 ring-1 transition-colors',
                    on ? 'bg-stone-950 text-white ring-stone-950' : 'ring-stone-200 group-hover:ring-stone-300',
                  )}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                    <path d="M6 1.5v9M1.5 6h9" />
                  </svg>
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div
                  id={id}
                  role="region"
                  key="answer"
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                  transition={{ height: { duration: 0.35, ease: EASE }, opacity: { duration: 0.25, ease: 'easeOut' } }}
                  className="overflow-hidden"
                >
                  <motion.p
                    initial={reduce ? false : { y: -6 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="max-w-[62ch] pr-12 pb-6 text-pretty text-[15px] leading-[1.65] text-stone-600"
                  >
                    {it.answer}
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
