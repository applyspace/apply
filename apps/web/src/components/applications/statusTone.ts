import type { IconSvgElement } from '@hugeicons/react';
import {
  CheckmarkBadge01Icon,
  Delete02Icon,
  GhostIcon,
  HourglassIcon,
  MessageMultiple02Icon,
  UndoIcon,
} from '@hugeicons/core-free-icons';
import type { ApplicationStatus } from '@apply/core/applications';

/** Tailwind classes per status: a dot, a badge and the colour of its icon. */
export const STATUS_TONE: Record<ApplicationStatus, { dot: string; badge: string; icon: string }> = {
  waiting: {
    dot: 'bg-stone-400',
    badge: 'bg-stone-100 text-stone-700',
    icon: 'text-stone-500',
  },
  interviewing: {
    dot: 'bg-blue-500',
    badge: 'bg-blue-50 text-blue-700',
    icon: 'text-blue-600',
  },
  accepted: {
    dot: 'bg-green-500',
    badge: 'bg-green-50 text-green-700',
    icon: 'text-green-600',
  },
  rejected: {
    dot: 'bg-red-500',
    badge: 'bg-red-50 text-red-700',
    icon: 'text-red-500',
  },
  ghosted: {
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700',
    icon: 'text-amber-600',
  },
  withdrawn: {
    dot: 'bg-stone-300',
    badge: 'bg-muted text-muted-foreground',
    icon: 'text-stone-400',
  },
};

/** A small picto per status; a bin for rejected applications. */
export const STATUS_ICON: Record<ApplicationStatus, IconSvgElement> = {
  waiting: HourglassIcon,
  interviewing: MessageMultiple02Icon,
  accepted: CheckmarkBadge01Icon,
  ghosted: GhostIcon,
  withdrawn: UndoIcon,
  rejected: Delete02Icon,
};
