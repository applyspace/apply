import assert from 'node:assert/strict';
import { test } from 'node:test';
import { translations } from './i18n.ts';
import { matchQuestion } from './homeQuestions.ts';

test('every suggested question, typed by hand, gets its own answer in both languages', () => {
  for (const locale of ['en', 'fr'] as const) {
    for (const [kind, text] of Object.entries(translations[locale].home.chat.ask)) {
      assert.equal(matchQuestion(text), kind, text);
    }
  }
});

test('free wording is matched on its keywords, follow-ups before applications', () => {
  assert.equal(matchQuestion('When is my next interview?'), 'interviews');
  assert.equal(matchQuestion('Which applications should I follow up on?'), 'followUps');
  assert.equal(matchQuestion('Quelles candidatures relancer ?'), 'followUps');
  assert.equal(matchQuestion('Des échéances cette semaine ?'), 'followUps');
  assert.equal(matchQuestion('any new jobs'), 'offers');
  assert.equal(matchQuestion('Statut de mes candidatures'), 'status');
});

test('requests Home cannot fulfil are not answered with a list', () => {
  assert.equal(matchQuestion('Write a follow-up email to Tandem'), null);
  assert.equal(matchQuestion('Comment préparer mon entretien ?'), null);
  assert.equal(matchQuestion('What salary should I ask for?'), null);
  assert.equal(matchQuestion(''), null);
});
