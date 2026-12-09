'use client';

import { Dialog } from '@base-ui/react/dialog';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { useHubT } from '@/lib/applicationsI18n';
import { ApplicationForm, type HubDocument } from './ApplicationForm';

/** "New application": a large modal centred over the hub. */
export function NewApplicationPeek({
  open,
  onClose,
  today,
  companyNames,
  documents,
  capReached,
  cap,
}: {
  open: boolean;
  onClose: () => void;
  today: string;
  companyNames: string[];
  documents: HubDocument[];
  capReached: boolean;
  cap: number | null;
}) {
  const { t } = useHubT();
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(52rem,calc(100dvh-2rem))] w-[min(44rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl bg-background text-foreground shadow-2xl ring-1 ring-stone-900/[0.06] outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
          <header className="flex items-start gap-4 border-b border-stone-200 px-7 py-5">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="text-lg font-semibold tracking-tight">{t.form.pageTitle}</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-muted-foreground">{t.form.pageSubtitle}</Dialog.Description>
            </div>
            <Dialog.Close
              aria-label={t.form.cancel}
              className="-mr-2 flex size-8 items-center justify-center rounded-full text-stone-500 outline-none transition-colors hover:bg-stone-100 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={16} />
            </Dialog.Close>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6">
            {open && (
              <ApplicationForm
                today={today}
                companyNames={companyNames}
                documents={documents}
                capReached={capReached}
                cap={cap}
                onCreated={onClose}
                onCancel={onClose}
              />
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
