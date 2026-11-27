import { tokenizeText } from '@/utils/textNormalization';

export type PhraseIndexEntry<T> = {
  phrases: string[];
  value: T;
};

export type PhraseIndex<T> = {
  byLength: Map<number, Map<string, T>>;
  lengths: number[];
  maxLength: number;
};

/**
 * Builds a longest-first phrase index. This lets the translator prefer phrase
 * meaning ("how are you" -> HOW YOU) before falling back to individual words.
 */
export function buildPhraseIndex<T>(entries: PhraseIndexEntry<T>[]): PhraseIndex<T> {
  const byLength = new Map<number, Map<string, T>>();
  let maxLength = 0;

  for (const entry of entries) {
    for (const phrase of entry.phrases) {
      const tokens = tokenizeText(phrase);
      if (tokens.length === 0) {
        continue;
      }

      const key = tokens.join(' ');
      let bucket = byLength.get(tokens.length);
      if (!bucket) {
        bucket = new Map<string, T>();
        byLength.set(tokens.length, bucket);
      }
      bucket.set(key, entry.value);
      maxLength = Math.max(maxLength, tokens.length);
    }
  }

  const lengths = Array.from(byLength.keys()).sort((a, b) => b - a);

  return { byLength, lengths, maxLength };
}

export type PhraseMatch<T> = {
  length: number;
  value: T;
  phrase: string;
};

export function findLongestPhrase<T>(
  tokens: string[],
  startIndex: number,
  index: PhraseIndex<T>
): PhraseMatch<T> | null {
  for (const length of index.lengths) {
    if (startIndex + length > tokens.length) {
      continue;
    }

    const candidate = tokens.slice(startIndex, startIndex + length).join(' ');
    const bucket = index.byLength.get(length);
    const value = bucket?.get(candidate);
    if (value !== undefined) {
      return { length, value, phrase: candidate };
    }
  }

  return null;
}

export type SentenceStats = {
  wordCount: number;
  uniqueWords: string[];
};

export function getSentenceStats(input: string): SentenceStats {
  const words = tokenizeText(input);
  return {
    wordCount: words.length,
    uniqueWords: Array.from(new Set(words)),
  };
}
