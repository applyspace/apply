'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useBilling } from './BillingToggle';

/** A price as a plan card shows it: the amount ("$0.83"), its unit ("/mo") and the number behind it. */
export type ShownPrice = { value: number; amount: string; unit: string };

/** The app's motion theme (short, damped spring, no bounce), and the delay between two characters. */
const SPRING = { type: 'spring', stiffness: 300, damping: 30 } as const;
const STAGGER = 0.05;

/** The old character leaves and the new one comes in: upwards when the price goes up (dir 1), downwards when it goes down (dir -1). */
const ROLL = {
  enter: (dir: number) => ({ y: `${dir * 100}%`, opacity: 0 }),
  center: { y: '0%', opacity: 1 },
  exit: (dir: number) => ({ y: `${dir * -100}%`, opacity: 0 }),
};

const leadOf = (amount: string) => amount.match(/^\D*/)?.[0] ?? '';

/**
 * A plan price that follows the billing selector (founder, 8 Dec 2026): when the period changes, the characters that
 * differ roll one after the other, up when the new price is higher and down when it is lower, and the others stay
 * put. The currency sign does not move and the rest is laid out from the right, so the cents keep their place.
 * Server-rendered on the monthly price; reduced motion: an instant swap.
 */
export function RollingPrice({ monthly, quarterly }: { monthly: ShownPrice; quarterly: ShownPrice }) {
  const billing = useBilling();
  const reduce = useReducedMotion() ?? false;
  const [price, other] = billing === 'quarterly' ? [quarterly, monthly] : [monthly, quarterly];
  // Same amount (Free): the unit still changes, so it rolls the same way as the paid plans.
  const dir = price.value === other.value ? (billing === 'quarterly' ? 1 : -1) : price.value > other.value ? 1 : -1;
  const lead = leadOf(price.amount);
  const digits = price.amount.slice(lead.length);
  const slots = Math.max(...[monthly, quarterly].map((p) => p.amount.length - leadOf(p.amount).length));
  const chars = Array.from({ length: slots }, (_, i) => digits[i - (slots - digits.length)] ?? '');
  return (
    <>
      <span className="sr-only">
        {price.amount}
        {price.unit}
      </span>
      {/* Not selectable either: a copy of the price takes the plain text above. */}
      <span aria-hidden className="select-none">
        {lead}
        {chars.map((c, i) => (
          <Slot key={i} char={c} dir={dir} delay={i * STAGGER} reduce={reduce} />
        ))}
        <span className="ml-1 font-sans text-base tracking-normal text-stone-600">
          <Slot char={price.unit} dir={dir} delay={slots * STAGGER} reduce={reduce} />
        </span>
      </span>
    </>
  );
}

/** One character (or the unit) in its own window, faded at the top and bottom (.price-roll, site.css). An empty slot closes up. */
function Slot({ char, dir, delay, reduce }: { char: string; dir: number; delay: number; reduce: boolean }) {
  const transition = reduce ? { duration: 0 } : { ...SPRING, delay };
  return (
    <motion.span className="price-roll" initial={false} animate={{ width: char ? 'auto' : 0 }} transition={transition}>
      <AnimatePresence initial={false} custom={dir}>
        {char && (
          <motion.span key={char} custom={dir} variants={ROLL} initial="enter" animate="center" exit="exit" transition={transition}>
            {char}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  );
}

/**
 * The small line under a paid plan's price, which follows the billing selector too: how the plan is billed
 * ("Billed monthly", "$2.49 billed every quarter"). Server-rendered on the monthly line.
 */
export function BilledNote({ monthly, quarterly }: { monthly: string; quarterly: string }) {
  return useBilling() === 'quarterly' ? quarterly : monthly;
}
