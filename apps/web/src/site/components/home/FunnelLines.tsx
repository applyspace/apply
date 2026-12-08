'use client';

import { useEffect, useRef, useState } from 'react';

type Line = { d: string };

/**
 * Connect's funnel (founder, 8 Dec 2026): one SVG in real pixels over the section, a line from each board icon into
 * the results card, so every line starts exactly at its icon (no joint, no jump). Small offer cards slide along the
 * lines into the list, one after the other. Measured after mount and on resize; decorative, wide screens only.
 */
export function FunnelLines() {
  const ref = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<{ w: number; h: number; lines: Line[]; still: boolean } | null>(null);

  useEffect(() => {
    const svg = ref.current;
    const root = svg?.parentElement;
    if (!svg || !root) return;
    const measure = () => {
      const r = root.getBoundingClientRect();
      const card = root.querySelector('[data-funnel-target]')?.getBoundingClientRect();
      const icons = [...root.querySelectorAll('[data-funnel-source]')].map((el) => el.getBoundingClientRect());
      if (!card || !icons.length || r.width < 900) return setBox(null);
      const x1 = card.left - r.left;
      const y1 = card.top - r.top + Math.min(card.height / 2, 150);
      const lines = icons.map((ic) => {
        const x0 = ic.right - r.left + 10;
        const y0 = ic.top - r.top + ic.height / 2;
        const dx = x1 - x0;
        return { d: `M${x0} ${y0} C${x0 + dx * 0.55} ${y0} ${x0 + dx * 0.45} ${y1} ${x1} ${y1}` };
      });
      setBox({ w: r.width, h: r.height, lines, still: window.matchMedia('(prefers-reduced-motion: reduce)').matches });
    };
    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <svg ref={ref} aria-hidden className="home-funnel pointer-events-none absolute inset-0 hidden overflow-visible lg:block" width={box?.w ?? 0} height={box?.h ?? 0}>
      {box?.lines.map((l, i) => (
        <path key={i} id={`funnel-line-${i}`} d={l.d} />
      ))}
      {!box?.still &&
        box?.lines.map((l, i) => (
          <g key={`offer-${i}`} className="home-funnel-offer" opacity={0}>
            <rect x={-17} y={-11} width={34} height={22} rx={6} />
            <circle cx={-9} cy={0} r={3.5} style={{ fill: OFFER_TINT[i % OFFER_TINT.length] }} />
            <rect x={-3} y={-4} width={14} height={2.5} rx={1.25} className="home-funnel-offer-line" />
            <rect x={-3} y={1.5} width={9} height={2.5} rx={1.25} className="home-funnel-offer-line" />
            <animateMotion dur="3.6s" begin={`${i * 0.6}s`} repeatCount="indefinite" path={l.d} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.4 0 0.2 1" />
            <animate attributeName="opacity" dur="3.6s" begin={`${i * 0.6}s`} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.12;0.82;1" />
          </g>
        ))}
    </svg>
  );
}

const OFFER_TINT = ['#0a66c2', '#2164f3', '#0caa41', '#ffcd00', '#ff6b4a', '#7d5fff'];
