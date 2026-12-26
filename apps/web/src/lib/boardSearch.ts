import type { Source } from '@apply/core/platforms';
import type { Contract, ExperienceLevel, RemoteMode, Search } from '@apply/core/records';

/** The criteria a board's own search page understands. */
export type BoardSearchCriteria = Pick<
  Search,
  'searchTitle' | 'location' | 'contractTypes' | 'experienceLevels' | 'remoteMode'
>;

const LINKEDIN_CONTRACT: Record<Contract, string[]> = {
  CDI: ['F'],
  CDD: ['C', 'T'],
  Stage: ['I'],
  Freelance: ['C'],
  Apprentissage: ['I', 'C'],
};
const LINKEDIN_LEVEL: Record<ExperienceLevel, string[]> = {
  entry: ['1', '2'],
  mid: ['3', '4'],
  senior: ['4'],
  lead: ['5', '6'],
};
const LINKEDIN_REMOTE: Record<RemoteMode, string> = { onsite: '1', remote: '2', hybrid: '3' };

const codes = (values: string[][]) => [...new Set(values.flat())].sort().join(',');

/**
 * Results page of a job board for a search profile, opened in the user's own session (Apply for Mac).
 * Only filters each board is known to accept are set; the user refines the rest on the board.
 */
export function boardSearchUrl(board: Source, search: BoardSearchCriteria): string {
  const title = search.searchTitle.trim();
  const location = search.location?.trim() ?? '';
  const build = (base: string, params: Record<string, string>) => {
    const url = new URL(base);
    for (const [key, value] of Object.entries(params)) if (value) url.searchParams.set(key, value);
    return url.toString();
  };
  switch (board) {
    case 'linkedin':
      return build('https://www.linkedin.com/jobs/search/', {
        keywords: title,
        location,
        f_JT: codes((search.contractTypes ?? []).map((c) => LINKEDIN_CONTRACT[c] ?? [])),
        f_E: codes((search.experienceLevels ?? []).map((l) => LINKEDIN_LEVEL[l] ?? [])),
        f_WT: search.remoteMode ? LINKEDIN_REMOTE[search.remoteMode] : '',
      });
    case 'hellowork':
      return build('https://www.hellowork.com/fr-fr/emploi/recherche.html', { k: title, l: location });
    case 'wttj':
      // The place goes with the words: the name of the board's own place filter is not public.
      return build('https://www.welcometothejungle.com/fr/jobs', { query: [title, location].filter(Boolean).join(' ') });
    case 'jobsthatmakesense':
      return build('https://jobs.makesense.org/fr/s/jobs', { query: title });
  }
}
