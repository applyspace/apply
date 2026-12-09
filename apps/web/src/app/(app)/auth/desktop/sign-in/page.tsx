import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BrowserSignIn } from '@/components/auth/BrowserSignIn';

export const metadata: Metadata = { title: 'Sign in to Apply', robots: { index: false } };

/** Opened in the browser by the Mac app's "Continue in browser" (see lib/desktop-signin.ts). */
export default function DesktopBrowserSignInPage() {
  return (
    <Suspense>
      <BrowserSignIn />
    </Suspense>
  );
}
