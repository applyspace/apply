'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog } from '@base-ui/react/dialog';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, Loading02Icon } from '@hugeicons/core-free-icons';
import { useLocale } from '@/components/providers/Providers';
import { ImportDropzone, type ImportSource } from '@/components/onboarding/v2/ImportDropzone';
import { saveImportedFile } from '@/components/onboarding/v2/saveImportedFile';
import { ResumeImportFlow } from '@/components/profile/ResumeImportFlow';
import { Button } from '@/components/ui/button';

type Phase = { name: 'pick'; error: string | null } | { name: 'uploading' } | { name: 'review'; documentId: string };

/**
 * Profile creation from Home: the resume or LinkedIn PDF upload of onboarding, then the review of what
 * was read in it (the same flow as Settings > Documents). Nothing is written before the user confirms.
 */
export function ProfileImportDialog({
  open,
  onOpenChange,
  source,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  source: ImportSource;
}) {
  const { t } = useLocale();
  const copy = t.home.setup.importDialog;
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<Phase>({ name: 'pick', error: null });

  const close = () => {
    onOpenChange(false);
    setFile(null);
    setPhase({ name: 'pick', error: null });
    // The stored CV (and any imported entries) may complete the step.
    router.refresh();
  };

  async function upload() {
    if (!file) return;
    setPhase({ name: 'uploading' });
    const result = await saveImportedFile(file);
    setPhase(result.ok ? { name: 'review', documentId: result.documentId } : { name: 'pick', error: copy.errors[result.reason] });
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl bg-background text-foreground outline-none transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0">
          <header className="flex items-start justify-between gap-4 border-b px-6 py-4">
            <div>
              <Dialog.Title className="text-base font-semibold">{copy.title}</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-muted-foreground">{copy.description}</Dialog.Description>
            </div>
            <Dialog.Close
              aria-label={copy.close}
              className="-mr-2 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={18} />
            </Dialog.Close>
          </header>

          <div className="min-h-0 overflow-y-auto px-6 py-6">
            {phase.name === 'review' ? (
              <ResumeImportFlow documentId={phase.documentId} onClose={close} />
            ) : (
              <div className="flex flex-col gap-4">
                <ImportDropzone file={file} onFile={setFile} initialSource={source} />
                {phase.name === 'pick' && phase.error && (
                  <p role="alert" className="text-center text-sm text-destructive">
                    {phase.error}
                  </p>
                )}
                <div className="flex justify-end">
                  <Button onClick={upload} disabled={!file || phase.name === 'uploading'} className="gap-1.5">
                    {phase.name === 'uploading' && <HugeiconsIcon icon={Loading02Icon} size={16} className="animate-spin" />}
                    {phase.name === 'uploading' ? copy.uploading : copy.import}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
