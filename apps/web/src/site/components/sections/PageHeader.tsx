import type { ReactNode } from 'react';

/**
 * The header of the utility pages (founder, 8 Dec 2026: one header for Features, Pricing, Releases, Help center,
 * Guides and the legal pages): a centred display title, then a mono lead or a control such as the billing selector.
 */
export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <section className="px-(--gutter) pt-16 text-center sm:pt-24">
      {/* A long title breaks on two balanced lines (founder, 8 Dec 2026: the Pricing title on two lines). */}
      <h1 className="font-display mx-auto max-w-[12em] text-balance text-[44px] leading-[1.05] text-stone-950 sm:text-[64px]">{title}</h1>
      {lead && <p className="home-lead mx-auto mt-5 max-w-xl font-mono text-pretty">{lead}</p>}
      {children}
    </section>
  );
}
