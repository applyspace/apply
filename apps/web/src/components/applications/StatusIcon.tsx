import { HugeiconsIcon } from '@hugeicons/react';
import type { ApplicationStatus } from '@apply/core/applications';
import { cn } from '@/lib/utils';
import { STATUS_ICON, STATUS_TONE } from './statusTone';

/** The status picto in its colour. Decorative: the label next to it says the status. */
export function StatusIcon({ status, size = 14, className }: { status: ApplicationStatus; size?: number; className?: string }) {
  return (
    <HugeiconsIcon
      icon={STATUS_ICON[status]}
      size={size}
      strokeWidth={1.8}
      aria-hidden
      className={cn('shrink-0', STATUS_TONE[status].icon, className)}
    />
  );
}
