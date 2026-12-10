'use client';

import { useEffect, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { cn } from '@/lib/utils';
import { useLocale } from '@/components/providers/Providers';
import { ApplyMark } from '@/components/brand/ApplyLogo';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { getDesktopBridge, type DesktopUpdate } from '@/lib/desktop';

/** A newer Mac app version, downloaded in the background by the app (apps/macos, updater.rs). */
function useDesktopUpdate(): DesktopUpdate | null {
  const [update, setUpdate] = useState<DesktopUpdate | null>(null);

  useEffect(() => {
    const bridge = getDesktopBridge();
    if (!bridge?.getUpdate) return;
    let alive = true;
    const refresh = () => {
      bridge
        .getUpdate?.()
        .then((next) => {
          if (alive) setUpdate(next ?? null);
        })
        .catch(() => {});
    };
    refresh();
    const unsubscribe = bridge.onUpdateReady?.(refresh);
    // The app also wakes the page up; polling covers a page that was reloading at that moment.
    const timer = window.setInterval(refresh, 30 * 60 * 1000);
    return () => {
      alive = false;
      unsubscribe?.();
      window.clearInterval(timer);
    };
  }, []);

  return update;
}

/** Bottom of the sidebar, Mac app only: "Relaunch to update" once a new version is ready. */
export function UpdateCard({ collapsed }: { collapsed: boolean }) {
  const { t } = useLocale();
  const update = useDesktopUpdate();
  const [installing, setInstalling] = useState(false);

  if (!update) return null;

  const install = () => {
    const bridge = getDesktopBridge();
    if (!bridge?.installUpdate || installing) return;
    setInstalling(true);
    // On success the app restarts; on failure the current version keeps running.
    bridge.installUpdate().catch(() => setInstalling(false));
  };

  const label = installing ? t.sidebar.updating : t.sidebar.relaunchToUpdate;
  const version = `v${update.version}`;

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={install}
              disabled={installing}
              aria-label={`${label} (${version})`}
              className={cn(
                'flex size-8 items-center justify-center rounded-lg border border-sidebar-border bg-sidebar outline-none transition-colors',
                'hover:bg-sidebar-accent/60 focus-visible:ring-2 focus-visible:ring-sidebar-ring disabled:opacity-60',
              )}
            />
          }
        >
          <ApplyMark className="h-3.5 w-auto" />
        </TooltipTrigger>
        <TooltipContent side="right">
          {label} · {version}
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <button
      type="button"
      onClick={install}
      disabled={installing}
      className={cn(
        'group flex w-full items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar px-3 py-2.5 text-left outline-none transition-colors',
        'hover:bg-sidebar-accent/60 focus-visible:ring-2 focus-visible:ring-sidebar-ring disabled:opacity-60',
      )}
    >
      <ApplyMark className="h-4 w-auto shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-sidebar-foreground">{label}</span>
        <span className="block font-mono text-xs text-muted-foreground">{version}</span>
      </span>
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        size={16}
        aria-hidden="true"
        className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
      />
    </button>
  );
}
