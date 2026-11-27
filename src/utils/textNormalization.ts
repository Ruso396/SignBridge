import { normalizeRomanTamilToken } from '@/utils/tamilTransliteration';

/**
 * Common chat spellings that omit the apostrophe. Expanding them before
 * punctuation is stripped lets the same phrase rules handle "don't", "dont"
 * and "do not".
 */
const WORD_EXPANSIONS: Record<string, string> = {
  dont: 'do not',
  doesnt: 'does not',
  didnt: 'did not',
  isnt: 'is not',
  arent: 'are not',
  wasnt: 'was not',
  werent: 'were not',
  wont: 'will not',
  cant: 'cannot',
  couldnt: 'could not',
  shouldnt: 'should not',
  wouldnt: 'would not',
  im: 'i am',
  ive: 'i have',
  youre: 'you are',
  youve: 'you have',
  theyre: 'they are',
  theyve: 'they have',
  weve: 'we have',
  whats: 'what is',
  hows: 'how is',
  thats: 'that is',
  lets: 'let us',
  hes: 'he is',
  shes: 'she is',
  whos: 'who is',
  wheres: 'where is',
  whens: 'when is',
  whys: 'why is',
  aint: 'is not',
};

const APOSTROPHE_EXPANSIONS: Record<string, string> = {
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "won't": 'will not',
  "can't": 'cannot',
  "couldn't": 'could not',
  "shouldn't": 'should not',
  "wouldn't": 'would not',
  "i'm": 'i am',
  "i've": 'i have',
  "i'll": 'i will',
  "i'd": 'i would',
  "you're": 'you are',
  "you've": 'you have',
  "you'll": 'you will',
  "you'd": 'you would',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "we're": 'we are',
  "we've": 'we have',
  "they're": 'they are',
  "they've": 'they have',
  "that's": 'that is',
  "what's": 'what is',
  "how's": 'how is',
  "who's": 'who is',
  "where's": 'where is',
  "when's": 'when is',
  "why's": 'why is',
  "let's": 'let us',
  "there's": 'there is',
  "here's": 'here is',
};

export function expandContractions(input: string): string {
  let output = input.replace(/[’]/g, "'").toLowerCase();

  output = output.replace(/\b[a-z]+'[a-z]+\b/g, (match) => {
    return APOSTROPHE_EXPANSIONS[match] ?? match;
  });

  output = output
    .split(/\s+/)
    .map((token) => {
      const stripped = token.replace(/^[^a-z]+|[^a-z]+$/g, '');
      const expanded = WORD_EXPANSIONS[stripped];
      if (!expanded) {
        return token;
      }
      return token.replace(stripped, expanded);
    })
    .join(' ');

  return output;
}

/**
 * Normalization used only for matching. It preserves Unicode letters (including
 * Tamil combining marks) and numbers, removes punctuation, collapses space,
 * expands common contractions, and canonicalises romanized Tamil variants.
 */
export function normalizeText(input: string): string {
  const expanded = expandContractions(input.normalize('NFC'));

  const stripped = expanded
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (stripped.length === 0) {
    return '';
  }

  return stripped
    .split(' ')
    .map((token) => (/^[a-z]+$/.test(token) ? normalizeRomanTamilToken(token) : token))
    .join(' ');
}

export function tokenizeText(input: string): string[] {
  const normalized = normalizeText(input);
  return normalized.length > 0 ? normalized.split(' ') : [];
}

export function normalizeDisplayText(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}

export function toGlossLabel(input: string): string {
  return normalizeDisplayText(input).toUpperCase();
}

export function hasTamilScript(input: string): boolean {
  return /[\u0B80-\u0BFF]/u.test(input);
}

export function hasLatinLetters(input: string): boolean {
  return /[a-z]/i.test(input);
}

export function countWords(input: string): number {
  return tokenizeText(input).length;
}
