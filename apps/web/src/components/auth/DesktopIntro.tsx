'use client';

import { HugeiconsIcon } from '@hugeicons/react';
import { Calendar03Icon, Search01Icon, SentIcon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { OffersPreview } from '@/components/auth/OffersPreview';
import { ApplyLogo } from '@/components/brand/ApplyLogo';
import { useLocale } from '@/components/providers/Providers';
import { Button } from '@/components/ui/button';

/** Set once the intro has been seen (or skipped), so it only shows on the desktop app's first launch. */
export const DESKTOP_INTRO_KEY = 'apply.desktop.introSeen';

export function desktopIntroSeen(): boolean {
  try {
    return window.localStorage.getItem(DESKTOP_INTRO_KEY) === '1';
  } catch {
    return true;
  }
}

function markSeen() {
  try {
    window.localStorage.setItem(DESKTOP_INTRO_KEY, '1');
  } catch {
    // Storage blocked: the intro shows again next time, nothing else breaks.
  }
}

/** Screens before the sign-in. The sign-in screen itself is the last step, counted in the dots. */
const SCREENS = 2;

/**
 * Desktop app only: the two screens shown on first launch, before the sign-in screen (founder, 8 Dec 2026).
 * Onboarding look (design system): pastel wash, Exposure title, Geist Mono lead, flat stone-950 primary button.
 */
export function DesktopIntro({ onDone }: { onDone: () => void }) {
  const { t } = useLocale();
  const [screen, setScreen] = useState(0);
  const total = SCREENS + 1;

  function finish() {
    markSeen();
    onDone();
  }

  function next() {
    if (screen + 1 >= SCREENS) finish();
    else setScreen(screen + 1);
  }

  const title = screen === 0 ? t.auth.introWelcomeTitle : t.auth.introHowTitle;
  const subtitle = screen === 0 ? t.auth.introWelcomeSubtitle : t.auth.introHowSubtitle;

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
      <div aria-hidden className="onboarding-wash" />

      <header className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-10">
        <ApplyLogo className="h-7 w-auto" />
        <Button variant="ghost" className="h-9 px-4 font-semibold hover:bg-stone-950/[0.05]" onClick={finish}>
          {t.auth.introSkip}
        </Button>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center px-6 pt-[10vh]">
        <header key={screen} className="mx-auto mb-12 max-w-2xl text-center">
          <h1 className="font-display text-balance text-[2.75rem] leading-[1.05] text-foreground">{title}</h1>
          <p className="mt-5 font-mono text-[15px] [font-weight:500] tracking-[-0.03em] text-(--ink-soft)">{subtitle}</p>
        </header>

        {screen === 0 ? <WelcomeVisual /> : <HowVisual />}
      </main>

      <footer className="relative z-10 px-6 pt-8 pb-[8vh]">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <div className="flex items-center gap-1.5" role="img" aria-label={t.auth.introStep.replace('{n}', String(screen + 1)).replace('{total}', String(total))}>
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${i === screen ? 'w-5 bg-stone-950' : 'w-1.5 bg-stone-950/20'}`}
              />
            ))}
          </div>
          <Button size="lg" className="h-11 rounded-full px-6 font-semibold hover:bg-(--button-primary-hover)" onClick={next}>
            {t.auth.introContinue}
          </Button>
        </div>
      </footer>
    </div>
  );
}

/** A glimpse of the offers list, cropped in a flat translucent panel (no gradient, no shadow). */
function WelcomeVisual() {
  return (
    <div
      aria-hidden
      className="relative h-[19rem] w-full max-w-2xl overflow-hidden rounded-[2rem] bg-white/55 ring-1 ring-stone-950/[0.06]"
    >
      <div className="absolute left-10 top-10 origin-top-left scale-[0.72]">
        <OffersPreview />
      </div>
    </div>
  );
}

function HowVisual() {
  const { t } = useLocale();
  const items = [
    { icon: Search01Icon, fill: 'bg-wash-sky', title: t.auth.introFind, hint: t.auth.introFindHint },
    { icon: SentIcon, fill: 'bg-wash-violet', title: t.auth.introApply, hint: t.auth.introApplyHint },
    { icon: Calendar03Icon, fill: 'bg-wash-mint', title: t.auth.introPrepare, hint: t.auth.introPrepareHint },
  ];
  return (
    <ul className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <li key={item.title} className="flex flex-col gap-4 rounded-3xl bg-white/60 p-6 ring-1 ring-stone-950/[0.06]">
          <span className={`flex size-11 items-center justify-center rounded-2xl ${item.fill}`}>
            <HugeiconsIcon icon={item.icon} size={20} className="text-foreground" />
          </span>
          <div>
            <p className="text-[15px] font-semibold text-foreground">{item.title}</p>
            <p className="mt-1.5 text-sm leading-snug text-(--ink-soft)">{item.hint}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
