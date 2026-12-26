'use client';

import { useId, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog } from '@base-ui/react/dialog';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { INTERVIEW_STAGE_VALUES } from '@apply/core/records';
import { createInterview } from '@/app/(app)/(auth)/interviews/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useInterviewsT } from '@/lib/interviewsI18n';

export interface InterviewApplicationOption {
  id: string;
  label: string;
}

const control =
  'w-full rounded-2xl border border-transparent bg-input/50 px-3 py-2 text-sm outline-none transition-[color,box-shadow,background-color] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-50';

/** "New interview": a large modal centred over the page, the same look as "New application". */
export function NewInterviewModal({
  open,
  onClose,
  applications,
}: {
  open: boolean;
  onClose: () => void;
  applications: InterviewApplicationOption[];
}) {
  const { t } = useInterviewsT();
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(52rem,calc(100dvh-2rem))] w-[min(44rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl bg-background text-foreground shadow-2xl ring-1 ring-stone-900/[0.06] outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
          <header className="flex items-start gap-4 border-b border-stone-200 px-7 py-5">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="text-lg font-semibold tracking-tight">{t.form.title}</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-muted-foreground">{t.form.subtitle}</Dialog.Description>
            </div>
            <Dialog.Close
              aria-label={t.form.cancel}
              className="-mr-2 flex size-8 items-center justify-center rounded-full text-stone-500 outline-none transition-colors hover:bg-stone-100 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={16} />
            </Dialog.Close>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6">
            {open && <InterviewForm applications={applications} onDone={onClose} />}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function InterviewForm({ applications, onDone }: { applications: InterviewApplicationOption[]; onDone: () => void }) {
  const { t } = useInterviewsT();
  const router = useRouter();
  const [applicationId, setApplicationId] = useState(applications.length === 1 ? applications[0].id : '');
  const [stage, setStage] = useState<string>('HR');
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const ids = { app: useId(), stage: useId(), date: useId(), notes: useId() };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      // datetime-local has no zone: read it as the user's local time.
      const iso = scheduledAt ? new Date(scheduledAt).toISOString() : '';
      const result = await createInterview({ applicationId, stage, scheduledAt: iso, notes });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
      onDone();
    });
  }

  if (applications.length === 0) return <p className="text-sm text-muted-foreground">{t.form.noApplication}</p>;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={ids.app} className="text-sm font-medium">
          {t.form.application}
          <span aria-hidden="true"> *</span>
        </label>
        <select id={ids.app} required className={control} value={applicationId} onChange={(e) => setApplicationId(e.target.value)}>
          <option value="" disabled>
            {t.form.applicationPlaceholder}
          </option>
          {applications.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={ids.stage} className="text-sm font-medium">
            {t.form.stage}
          </label>
          <select id={ids.stage} className={control} value={stage} onChange={(e) => setStage(e.target.value)}>
            {INTERVIEW_STAGE_VALUES.map((s) => (
              <option key={s} value={s}>
                {t.stages[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={ids.date} className="text-sm font-medium">
            {t.form.scheduledAt}
          </label>
          <Input id={ids.date} type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={ids.notes} className="text-sm font-medium">
          {t.form.notes}
        </label>
        <textarea id={ids.notes} rows={4} maxLength={4000} className={control} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          {t.form.cancel}
        </Button>
        <Button type="submit" disabled={pending || !applicationId}>
          {pending ? t.form.saving : t.form.submit}
        </Button>
      </div>
    </form>
  );
}
