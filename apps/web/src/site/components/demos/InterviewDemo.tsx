'use client';

import { useEffect, useRef, useState } from 'react';
import { STEPS } from './data';
import { INTERVIEW_INITIAL, InterviewScreen, type InterviewState } from './InterviewScreen';

/** Time on each round when the demo plays by itself. */
const AUTOPLAY_MS = 4200;

/**
 * Live interview process: click through the rounds (or use the arrow keys) and tick prep notes. With `autoplay`
 * (home, founder 7 Dec 2026) it walks through the rounds by itself while it is on screen; it pauses while the pointer
 * or focus is inside, stops for good on the first click or key, and never runs with reduced motion.
 */
export function InterviewDemo({ autoplay = false, wide = false }: { autoplay?: boolean; wide?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<InterviewState>(INTERVIEW_INITIAL);
  const [stopped, setStopped] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!autoplay || !el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [autoplay]);

  useEffect(() => {
    if (!autoplay || stopped || paused || !visible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Below lg the panel takes the height of each round, so playing by itself would move the page (CLS): click only there.
    if (!window.matchMedia('(min-width: 1024px)').matches) return;
    const t = window.setInterval(() => setState((s) => ({ ...s, step: (s.step + 1) % STEPS.length })), AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [autoplay, stopped, paused, visible]);

  const go = (i: number, focus = false) => {
    setStopped(true);
    const step = Math.max(0, Math.min(STEPS.length - 1, i));
    setState((s) => ({ ...s, step }));
    if (focus) root.current?.querySelector<HTMLButtonElement>(`#interview-tab-${STEPS[step].id}`)?.focus();
  };
  return (
    <div
      ref={root}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <InterviewScreen
        state={state}
        wide={wide}
        playMs={autoplay && !stopped && !paused && visible && typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches ? AUTOPLAY_MS : undefined}
        onStep={(i) => go(i)}
        onStepKeyDown={(e) => {
          const last = STEPS.length - 1;
          const to: Record<string, number> = { ArrowRight: state.step === last ? 0 : state.step + 1, ArrowLeft: state.step === 0 ? last : state.step - 1, Home: 0, End: last };
          if (!(e.key in to)) return;
          e.preventDefault();
          go(to[e.key], true);
        }}
        onCheck={(key) => {
          setStopped(true);
          setState((s) => ({ ...s, checked: s.checked.includes(key) ? s.checked.filter((k) => k !== key) : [...s.checked, key] }));
        }}
      />
    </div>
  );
}
