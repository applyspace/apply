/**
 * Centered step title and one-line subtitle, with a generous gap between them. Design system (founder, 8 Dec 2026):
 * the title in Exposure (.font-display, single weight, never bold), the subtitle in Geist Mono in the soft ink.
 */
export function StepHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mx-auto mb-12 max-w-2xl text-center">
      <h1 className="font-display text-balance text-[2.75rem] leading-[1.05] text-foreground">{title}</h1>
      <p className="mt-5 font-mono text-[15px] [font-weight:500] tracking-[-0.03em] text-(--ink-soft)">{subtitle}</p>
    </header>
  );
}
