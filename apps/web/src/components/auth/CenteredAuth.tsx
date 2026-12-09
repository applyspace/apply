import { ApplyLogo } from '@/components/brand/ApplyLogo';

/**
 * Minimal centred sign-in layout (founder, 9 Dec 2026, Notion's desktop sign-in as the reference):
 * the logo, a two-line heading (Exposure title, soft ink subtitle), then the actions.
 * Used by the Mac app's sign-in screen and the browser page it opens.
 */
export function CenteredAuth({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-16 text-center text-foreground">
      <ApplyLogo className="h-8 w-auto" />
      <h1 className="mt-10 font-display text-balance text-[2.25rem] leading-[1.1]">{title}</h1>
      <p className="mt-3 text-balance text-lg font-medium text-(--ink-soft)">{subtitle}</p>
      <div className="mt-10 flex w-full max-w-[22rem] flex-col gap-2.5">{children}</div>
      {footer && <div className="mt-8 max-w-[22rem] text-xs leading-relaxed text-stone-500">{footer}</div>}
    </main>
  );
}
