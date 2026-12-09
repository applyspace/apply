'use client';

import { useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { BulbIcon, CloudUploadIcon, File01Icon } from '@hugeicons/core-free-icons';
import { LinkedInIcon } from '@/components/icons/LinkedInIcon';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { SEGMENT_GROUP, SEGMENT_ITEM, SegmentPill } from '@/components/onboarding/v2/fields';
import { cn } from '@/lib/utils';

export type ImportSource = 'cv' | 'linkedin';
type Source = ImportSource;

const COPY: Record<Source, { title: string; hint: string }> = {
  cv: { title: 'Upload your resume', hint: 'PDF or DOCX, up to 3 MB' },
  linkedin: { title: 'Upload your LinkedIn PDF', hint: 'PDF, up to 3 MB' },
};

/**
 * Onboarding import step: a Resume / LinkedIn Profile switch above a dashed upload zone.
 * The LinkedIn export tip is rendered below the zone so nothing above it moves.
 */
export function ImportDropzone({
  file,
  onFile,
  initialSource = 'cv',
}: {
  file: File | null;
  onFile: (file: File | null) => void;
  /** Tab selected first (Home opens it on LinkedIn from its LinkedIn button). */
  initialSource?: ImportSource;
}) {
  const [source, setSource] = useState<Source>(initialSource);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const copy = COPY[source];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4">
      <ToggleGroup spacing={1} className={SEGMENT_GROUP} value={[source]} onValueChange={(v) => v[0] && setSource(v[0] as Source)} aria-label="Import source">
        <ToggleGroupItem value="cv" className={cn(SEGMENT_ITEM, 'h-10 gap-2.5 px-5 text-base')}>
          {source === 'cv' && <SegmentPill group="import" />}
          <HugeiconsIcon icon={File01Icon} size={20} strokeWidth={1.8} />
          Resume
        </ToggleGroupItem>
        <ToggleGroupItem value="linkedin" className={cn(SEGMENT_ITEM, 'h-10 gap-2.5 px-5 text-base')}>
          {source === 'linkedin' && <SegmentPill group="import" />}
          <LinkedInIcon className="size-5 text-[#0A66C2]" />
          LinkedIn Profile
        </ToggleGroupItem>
      </ToggleGroup>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFile(e.dataTransfer.files[0] ?? null);
        }}
        className={cn(
          'flex min-h-52 w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-stone-950/[0.12] bg-white/50 px-6 py-8 text-center backdrop-blur-sm transition-colors',
          dragging && 'border-primary bg-white',
        )}
      >
        <span className="flex size-14 items-center justify-center rounded-2xl bg-wash-violet text-stone-900">
          <HugeiconsIcon icon={CloudUploadIcon} size={24} strokeWidth={1.8} />
        </span>
        <div className="space-y-1">
          <p className="text-base font-medium">{file ? file.name : copy.title}</p>
          <p className="text-sm text-muted-foreground">{file ? 'Ready to import' : copy.hint}</p>
        </div>
        <input ref={input} type="file" accept=".pdf,.docx" className="sr-only" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
        <Button size="lg" onClick={() => input.current?.click()}>
          {file ? 'Choose another file' : 'Browse files'}
        </Button>
      </div>

      {source === 'linkedin' && (
        <div className="flex w-full items-start gap-3 rounded-3xl bg-wash-sky/70 px-5 py-3 text-sm text-stone-900">
          <HugeiconsIcon icon={BulbIcon} size={20} strokeWidth={1.8} className="mt-0.5 shrink-0 text-stone-700" />
          <div>
            <p className="font-medium">Export your LinkedIn profile as a PDF</p>
            <ol className="mt-1.5 list-decimal space-y-0.5 pl-4 text-stone-700">
              <li>
                Go to{' '}
                <a href="https://www.linkedin.com/in/me/" target="_blank" rel="noopener noreferrer" className="font-medium text-stone-950 underline underline-offset-2">
                  your profile on LinkedIn
                </a>
                .
              </li>
              <li>Click More (or Resources) under your name, then Save to PDF.</li>
              <li>Drop the downloaded PDF in the box above.</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
