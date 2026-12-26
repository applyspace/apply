import type { Source } from '@apply/core/platforms';
import type { ConnectorOffer } from './connectors/types';

/** An offer the user kept on a job board, as Apply for Mac hands it over (apps/macos board_offers.rs). */
export interface BoardOffer {
  /** Identifies the click, to answer it. Not an offer id. */
  id: number;
  board: string;
  url: string;
  title: string;
  company: string;
  location: string;
  contract: string;
  salary: string;
  description: string;
  postedAt: string;
}

const DOMAINS: Record<Source, string> = {
  linkedin: 'linkedin.com',
  wttj: 'welcometothejungle.com',
  hellowork: 'hellowork.com',
  jobsthatmakesense: 'makesense.org',
};

/** Stable id and address of a job page, without tracking or search parameters. Null for any other page. */
function jobPage(board: Source, raw: string): { externalId: string; url: string } | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const domain = DOMAINS[board];
  if (url.protocol !== 'https:' || (url.hostname !== domain && !url.hostname.endsWith(`.${domain}`))) return null;
  const path = url.pathname;
  const page = (externalId: string) => ({ externalId, url: `${url.origin}${path}` });

  switch (board) {
    case 'linkedin': {
      const current = url.searchParams.get('currentJobId') ?? '';
      const id = /\/jobs\/view\/(?:[^/]*-)?(\d+)/.exec(path)?.[1] ?? (/^\d+$/.test(current) ? current : null);
      return id ? { externalId: id, url: `https://www.linkedin.com/jobs/view/${id}/` } : null;
    }
    case 'hellowork': {
      const id = /\/emplois\/(\d+)\.html/.exec(path)?.[1];
      return id ? page(id) : null;
    }
    case 'wttj': {
      const match = /\/companies\/([^/]+)\/jobs\/([^/]+)/.exec(path);
      return match ? page(`${match[1]}/${match[2]}`) : null;
    }
    case 'jobsthatmakesense': {
      const id = /\/s\//.test(path) ? null : /\/jobs\/([^/]+)/.exec(path)?.[1];
      return id ? page(id) : null;
    }
  }
}

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Checks an offer coming from the Mac app and shapes it for `saveOffers`. Null when it can't be saved. */
export function toConnectorOffer(input: BoardOffer): { platform: Source; offer: ConnectorOffer } | null {
  if (!input || typeof input !== 'object' || !Object.hasOwn(DOMAINS, input.board)) return null;
  const platform = input.board as Source;
  const page = jobPage(platform, text(input.url, 2000));
  const title = text(input.title, 300);
  const company = text(input.company, 300);
  if (!page || !title || !company) return null;
  const posted = Date.parse(text(input.postedAt, 40));
  return {
    platform,
    offer: {
      ...page,
      title,
      company,
      location: text(input.location, 300) || undefined,
      contract: text(input.contract, 40) || undefined,
      salary: text(input.salary, 100) || undefined,
      description: text(input.description, 20_000) || undefined,
      postedAt: Number.isNaN(posted) ? undefined : new Date(posted).toISOString(),
    },
  };
}
