/**
 * Releases (/releases). Only public releases, newest first, in plain words for users. The early
 * alpha builds (Oct and Apr 2026) are left out on purpose: the page shows an empty state until
 * the first public release. Add an entry when a release goes out.
 */
export type ChangelogEntry = { date: string; version: string; title: string; items: string[] };

export const changelog: ChangelogEntry[] = [];
