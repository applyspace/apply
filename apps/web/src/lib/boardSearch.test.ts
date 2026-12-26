import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toConnectorOffer, type BoardOffer } from './boardOffer.ts';
import { boardSearchUrl, type BoardSearchCriteria } from './boardSearch.ts';

const search: BoardSearchCriteria = {
  searchTitle: 'Product Designer',
  location: 'Paris',
  contractTypes: ['CDI'],
  experienceLevels: ['mid', 'senior'],
  remoteMode: 'hybrid',
};

const offer: BoardOffer = {
  id: 1,
  board: 'linkedin',
  url: 'https://www.linkedin.com/jobs/search/?currentJobId=4012345678&keywords=designer',
  title: ' Product Designer ',
  company: 'Acme',
  location: 'Paris',
  contract: '',
  salary: '',
  description: '',
  postedAt: '2026-12-01',
};

test('opens the results of each board with the search profile', () => {
  const linkedin = new URL(boardSearchUrl('linkedin', search));
  assert.equal(linkedin.origin + linkedin.pathname, 'https://www.linkedin.com/jobs/search/');
  assert.deepEqual(Object.fromEntries(linkedin.searchParams), {
    keywords: 'Product Designer',
    location: 'Paris',
    f_JT: 'F',
    f_E: '3,4',
    f_WT: '3',
  });
  assert.equal(
    boardSearchUrl('hellowork', search),
    'https://www.hellowork.com/fr-fr/emploi/recherche.html?k=Product+Designer&l=Paris',
  );
  assert.equal(boardSearchUrl('wttj', search), 'https://www.welcometothejungle.com/fr/jobs?query=Product+Designer+Paris');
  assert.equal(boardSearchUrl('jobsthatmakesense', search), 'https://jobs.makesense.org/fr/s/jobs?query=Product+Designer');
});

test('leaves out criteria the profile does not set', () => {
  const empty = { ...search, location: null, contractTypes: null, experienceLevels: null, remoteMode: null };
  assert.equal(boardSearchUrl('linkedin', empty), 'https://www.linkedin.com/jobs/search/?keywords=Product+Designer');
});

test('the same offer gets one id and address wherever it was opened', () => {
  const fromList = toConnectorOffer(offer);
  const fromPage = toConnectorOffer({ ...offer, url: 'https://fr.linkedin.com/jobs/view/product-designer-at-acme-4012345678?trk=x' });
  assert.deepEqual(fromList, fromPage);
  assert.equal(fromList?.offer.externalId, '4012345678');
  assert.equal(fromList?.offer.url, 'https://www.linkedin.com/jobs/view/4012345678/');
  assert.equal(fromList?.offer.title, 'Product Designer');
  assert.equal(fromList?.offer.postedAt, '2026-12-01T00:00:00.000Z');
});

test('reads job pages of the other boards', () => {
  const id = (board: string, url: string) => toConnectorOffer({ ...offer, board, url })?.offer.externalId;
  assert.equal(id('hellowork', 'https://www.hellowork.com/fr-fr/emplois/123.html?x=1'), '123');
  assert.equal(id('wttj', 'https://www.welcometothejungle.com/fr/companies/acme/jobs/designer_paris?q=1'), 'acme/designer_paris');
  assert.equal(id('jobsthatmakesense', 'https://jobs.makesense.org/fr/jobs/abc-1'), 'abc-1');
});

test('refuses anything that is not an offer of the board', () => {
  for (const bad of [
    { url: 'https://www.linkedin.com/feed/' },
    { url: 'https://linkedin.com.evil.test/jobs/view/12' },
    { url: 'http://www.linkedin.com/jobs/view/12' },
    { url: 'nope' },
    { title: ' ' },
    { company: '' },
    { board: 'toString' },
    { board: 'jobsthatmakesense', url: 'https://jobs.makesense.org/fr/s/jobs/France' },
  ]) {
    assert.equal(toConnectorOffer({ ...offer, ...bad }), null, JSON.stringify(bad));
  }
  assert.equal(toConnectorOffer({ ...offer, postedAt: 'soon' })?.offer.postedAt, undefined);
});
