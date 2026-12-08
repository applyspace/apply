import type { Metadata } from 'next';
import { headers } from 'next/headers';
import './globals.css';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DesktopAuthBridge } from '@/components/auth/DesktopAuthBridge';
import { Providers } from '@/components/providers/Providers';
import { getCurrentUser } from '@/lib/auth';
import { isDemoRequest } from '@/lib/hosted';
import { cn } from "@/lib/utils";
import { exposure, geistApp, geistMono } from '@/styles/fonts';

// Fonts and colours are shared with the website (src/styles): Geist for text, Geist Mono for leads, Exposure for big
// titles (.font-display). Fraunces is gone (design system, 8 Dec 2026).

// Force dynamic rendering for the whole tree — this Electron app has zero
// static content: every page reads the Supabase session at request time.
// Static pre-render would fire up workers that each load the server bundle,
// OOM-ing the build.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ApplySpace',
  description: 'Your personal job research dashboard',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  // First visit: follow the browser language (Apply is built for French job seekers).
  const preferred = (await headers()).get('accept-language')?.split(',')[0] ?? '';
  const initialLocale = /^fr/i.test(preferred) ? 'fr' : 'en';
  // The public demo host never sends analytics (see docs/demo-account.md).
  const demo = await isDemoRequest();

  return (
    <html lang={initialLocale} className={cn("font-sans", geistApp.variable, geistMono.variable, exposure.variable)}>
      <body className="antialiased tracking-[-0.011em]">
        <Providers user={user} initialLocale={initialLocale} demo={demo}>
          <DesktopAuthBridge />
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </Providers>
      </body>
    </html>
  );
}
