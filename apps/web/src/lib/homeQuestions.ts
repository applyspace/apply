/** The questions Home answers from the user's own data, with no AI involved. */
export type HomeQuestion = 'interviews' | 'followUps' | 'offers' | 'status';

/**
 * Words that point to each question, in English and French, tested in this order: "follow up on my
 * applications" is about follow-ups, not about the status of the applications.
 */
const KEYWORDS: readonly [HomeQuestion, RegExp][] = [
  ['followUps', /\b(follow(ed|ing)?[ -]?ups?|chase|deadlines?|relanc\w*|echeances?|dates? limites?)\b/],
  ['interviews', /\b(interviews?|entretiens?)\b/],
  ['status', /\b(where (do )?i stand|status|statuts?|progress|applications?|candidatures?|ou j ?en suis)\b/],
  ['offers', /\b(offers?|jobs?|openings?|offres?|postes?)\b/],
];

/**
 * A request to do something, or a question about why or how: showing a list would not answer it.
 */
const NOT_A_LOOKUP = /\b(write|draft|prepare|why|how (do|can|should|to)|ecri(s|re|vez)|redige\w*|prepare\w*|pourquoi|comment)\b/;

/** The question a typed sentence asks, or `null` when Home cannot answer it. */
export function matchQuestion(text: string): HomeQuestion | null {
  const plain = text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[’']/g, ' ');
  if (NOT_A_LOOKUP.test(plain)) return null;
  return KEYWORDS.find(([, words]) => words.test(plain))?.[0] ?? null;
}
