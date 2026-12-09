import { ApplyMark } from '@/components/brand/ApplyLogo';

/**
 * Minimal centred sign-in layout (founder, 9 Dec 2026, Notion's desktop sign-in as the reference):
 * on the website's pastel wash, the logo, the title in Exposure set like the homepage title, a one-line
 * lead in Geist Mono, then the actions. Used by the Mac app's sign-in screen and the browser page it opens.
 */
export function CenteredAuth({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string | readonly string[];
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const lines = typeof title === 'string' ? [title] : title;
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 py-16 text-center text-foreground">
      <div aria-hidden className="onboarding-wash" />
      <div className="relative z-10 flex w-full flex-col items-center">
        <ApplyMark className="h-9 w-auto" />
        <h1 className="mt-10 font-display text-balance text-[clamp(2rem,3.4vw,2.75rem)] leading-[1.05] [letter-spacing:-0.09em]">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-6 font-mono text-[15px] leading-6 [font-weight:500] tracking-[-0.03em] text-(--ink-soft)">{subtitle}</p>
        <div className="mt-10 flex w-full max-w-[22rem] flex-col gap-2.5">{children}</div>
        {footer && <div className="mt-8 max-w-[22rem] text-xs leading-relaxed text-(--ink-soft)">{footer}</div>}
      </div>
    </main>
  );
}
