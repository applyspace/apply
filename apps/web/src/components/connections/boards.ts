import type { Source } from '@apply/core/platforms';

/** A job board the user can connect. `source` is set for the boards we already search; the others are listed as soon. */
export interface JobBoard {
  id: string;
  label: string;
  /** Domain for the Brandfetch icon. */
  domain: string;
  source?: Source;
}

/** Ordered by reach (site decision, 7 Dec 2026). Indeed and Glassdoor have no connector yet. */
export const JOB_BOARDS: JobBoard[] = [
  { id: 'linkedin', label: 'LinkedIn', domain: 'linkedin.com', source: 'linkedin' },
  { id: 'indeed', label: 'Indeed', domain: 'indeed.com' },
  { id: 'glassdoor', label: 'Glassdoor', domain: 'glassdoor.com' },
  { id: 'wttj', label: 'Welcome to the Jungle', domain: 'welcometothejungle.com', source: 'wttj' },
  { id: 'hellowork', label: 'HelloWork', domain: 'hellowork.com', source: 'hellowork' },
  { id: 'jobsthatmakesense', label: 'Jobs that Make Sense', domain: 'jobsthatmakesense.org', source: 'jobsthatmakesense' },
];

export function countConnected(statuses: Record<string, boolean>): number {
  return Object.values(statuses).filter(Boolean).length;
}
