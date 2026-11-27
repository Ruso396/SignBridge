import { PHRASE_COUNT, PHRASE_DICTIONARY } from '@/data/phraseDictionary';
import { SIGN_BY_ID, SIGN_DICTIONARY, TRANSLATION_DISCLAIMER } from '@/data/signDictionary';
import {
  NEGATION_WORDS,
  NUMBER_WORDS,
  OMITTED_GRAMMAR_WORDS,
} from '@/data/translationRules';
import { getSignAsset } from '@/services/signAssetRegistry';
import { analyzeSentence } from '@/services/sentenceAnalyzer';
import type {
  ClauseAnalysis,
  IntentType,
  PhraseEntry,
  SignId,
  SignToken,
  TextLanguage,
  TranslationResult,
} from '@/types/sign';
import { getLanguageLabel } from '@/utils/languageDetection';
import { buildPhraseIndex, findLongestPhrase, type PhraseIndexEntry } from '@/utils/sentenceProcessing';
import {
  normalizeDisplayText,
  normalizeText,
  toGlossLabel,
  tokenizeText,
} from '@/utils/textNormalization';

function aliasLanguage(alias: string): TextLanguage {
  return /[\u0B80-\u0BFF]/u.test(alias) ? 'ta' : 'en';
}

/**
 * Multi-word aliases become phrase rules automatically. That means adding
 * "come home" to COME's aliases is enough to support the phrase; no separate
 * translation code is required.
 */
const ALIAS_PHRASE_ENTRIES: PhraseIndexEntry<PhraseEntry>[] = SIGN_DICTIONARY.flatMap(
  (entry) => {
    const aliases = [...entry.englishAliases, ...entry.tamilAliases];

    return aliases
      .filter((alias) => tokenizeText(alias).length > 1)
      .map((alias) => ({
        phrases: [alias],
        value: {
          phrases: [alias],
          signs: [entry.id],
          language: aliasLanguage(alias),
        },
      }));
  }
);

// Explicit phrases are added last so they win over an equivalent alias phrase.
const PHRASE_INDEX = buildPhraseIndex<PhraseEntry>([
  ...ALIAS_PHRASE_ENTRIES,
  ...PHRASE_DICTIONARY.map((entry) => ({
    phrases: entry.phrases,
    value: entry,
  })),
]);

const WORD_LOOKUP = (() => {
  const lookup = new Map<string, SignId>();

  for (const entry of SIGN_DICTIONARY) {
    for (const alias of [...entry.englishAliases, ...entry.tamilAliases]) {
      const tokens = tokenizeText(alias);
      if (tokens.length !== 1) {
        continue;
      }

      lookup.set(tokens[0], entry.id);
    }
  }

  return lookup;
})();

function makeToken(params: {
  index: number;
  input: string;
  signId: SignId | null;
  source: SignToken['source'];
  matchedPhrase?: string;
  unknownNote?: string;
}): SignToken {
  const { index, input, signId, source, matchedPhrase, unknownNote } = params;

  if (!signId) {
    return {
      index,
      input,
      signId: null,
      label: toGlossLabel(input),
      vocabularySupported: false,
      animationAvailable: false,
      animationKey: null,
      source: 'unknown',
      note: unknownNote ?? 'No sign in the current vocabulary. Add a verified asset to support it.',
    };
  }

  const entry = SIGN_BY_ID[signId];
  const asset = getSignAsset(signId);

  return {
    index,
    input,
    signId,
    label: entry.label,
    vocabularySupported: true,
    animationAvailable: asset.playable,
    animationKey: asset.animationKey,
    source,
    matchedPhrase,
    note: asset.playable
      ? entry.movementNotes
      : 'This sign is in the vocabulary, but no playable animation is registered yet.',
  };
}

function splitRawWords(clause: string): string[] {
  return clause
    .replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 0);
}

function isCapitalized(word: string): boolean {
  const first = word.charAt(0);
  return first.length > 0 && first === first.toUpperCase() && first !== first.toLowerCase();
}

function unknownNoteFor(rawWord: string, normalizedWord: string): string {
  if (/^\d+$/u.test(normalizedWord) || NUMBER_WORDS.has(normalizedWord)) {
    return 'Numbers are not supported yet because no verified number signs are bundled. The rest of the sentence still plays.';
  }

  if (isCapitalized(rawWord)) {
    return 'Proper name or unknown capitalized word. No verified ISL fingerspelling asset is bundled, so it is reported as unsupported instead of being invented.';
  }

  return 'No sign in the current vocabulary. The rest of the sentence still plays; add a verified asset to support this word.';
}

/**
 * Automatic sentence-level translation.
 *
 * Pipeline:
 *   detect language -> split clauses -> detect intent -> longest phrase match
 *   -> word/alias match -> negation/grammar handling -> unsupported reporting.
 *
 * It is deliberately transparent about what it can and cannot sign.
 */
export function translateToSigns(rawInput: string): TranslationResult {
  const inputText = normalizeDisplayText(rawInput);
  const analysis = analyzeSentence(rawInput);
  const tokens: SignToken[] = [];
  const clauses: ClauseAnalysis[] = [];
  const intents: IntentType[] = [];
  const phraseMatches: string[] = [];
  const omittedWords: string[] = [];

  for (const clause of analysis.clauses) {
    const tokenStart = tokens.length;
    const words = clause.tokens;
    const rawWords = splitRawWords(clause.text);
    let index = 0;

    while (index < words.length) {
      const phraseMatch = findLongestPhrase(words, index, PHRASE_INDEX);

      if (phraseMatch) {
        const phraseEntry = phraseMatch.value;
        const labels: string[] = [];

        for (const signId of phraseEntry.signs) {
          tokens.push(
            makeToken({
              index: tokens.length,
              input: phraseMatch.phrase,
              signId,
              source: 'phrase',
              matchedPhrase: phraseMatch.phrase,
            })
          );
          labels.push(SIGN_BY_ID[signId].label);
        }

        phraseMatches.push(`${phraseMatch.phrase} → ${labels.join(' + ')}`);
        index += phraseMatch.length;
        continue;
      }

      const word = words[index];
      const rawWord = rawWords[index] ?? word;

      // "do not", "does not", "did not": the auxiliary is grammar, not a sign.
      if (
        (word === 'do' || word === 'does' || word === 'did') &&
        words[index + 1] === 'not'
      ) {
        omittedWords.push(rawWord);
        index += 1;
        continue;
      }

      if (OMITTED_GRAMMAR_WORDS.has(word)) {
        omittedWords.push(rawWord);
        index += 1;
        continue;
      }

      if (word === 'cannot' || word === 'cant') {
        tokens.push(
          makeToken({
            index: tokens.length,
            input: rawWord,
            signId: 'CAN',
            source: 'word',
          })
        );
        tokens.push(
          makeToken({
            index: tokens.length,
            input: rawWord,
            signId: 'NO',
            source: 'word',
          })
        );
        index += 1;
        continue;
      }

      const signId = WORD_LOOKUP.get(word) ?? null;

      if (signId) {
        tokens.push(
          makeToken({
            index: tokens.length,
            input: rawWord,
            signId,
            source: 'word',
          })
        );
        index += 1;
        continue;
      }

      if (NEGATION_WORDS.has(word)) {
        tokens.push(
          makeToken({
            index: tokens.length,
            input: rawWord,
            signId: 'NO',
            source: 'word',
          })
        );
        index += 1;
        continue;
      }

      tokens.push(
        makeToken({
          index: tokens.length,
          input: rawWord,
          signId: null,
          source: 'unknown',
          unknownNote: unknownNoteFor(rawWord, word),
        })
      );
      index += 1;
    }

    const tokenEnd = tokens.length;
    clauses.push({
      text: clause.text,
      language: clause.language,
      intent: clause.intent,
      tokenStart,
      tokenEnd,
      signLabels: tokens.slice(tokenStart, tokenEnd).map((token) => token.label),
    });
    intents.push(clause.intent);
  }

  const unsupportedWords = Array.from(
    new Set(
      tokens
        .filter((token) => !token.vocabularySupported)
        .map((token) => token.input)
        .filter((word) => word.length > 0)
    )
  );

  const pendingAnimationSigns = Array.from(
    new Set(
      tokens
        .filter((token) => token.vocabularySupported && !token.animationAvailable)
        .map((token) => token.signId)
        .filter((signId): signId is SignId => signId !== null)
    )
  );

  const supportedAnimationCount = tokens.filter((token) => token.animationAvailable).length;
  const unsupportedCount = tokens.filter((token) => !token.animationAvailable).length;
  const hasSupportedSigns = supportedAnimationCount > 0;

  return {
    inputText,
    normalizedText: normalizeText(rawInput),
    language: analysis.detection.language,
    languageLabel: getLanguageLabel(analysis.detection),
    script: analysis.detection.script,
    romanizedTamil: analysis.detection.romanizedTamil,
    tokens,
    clauses,
    intents: Array.from(new Set(intents)),
    unsupportedWords,
    omittedWords: Array.from(new Set(omittedWords.filter((word) => word.length > 0))),
    pendingAnimationSigns,
    phraseMatches: Array.from(new Set(phraseMatches)),
    supportedAnimationCount,
    unsupportedCount,
    hasSupportedSigns,
    partial: hasSupportedSigns && unsupportedCount > 0,
    disclaimer: TRANSLATION_DISCLAIMER,
  };
}

export function getSignLabel(signId: SignId): string {
  return SIGN_BY_ID[signId].label;
}

export function getVocabularySize(): number {
  return SIGN_DICTIONARY.length;
}

export function getPhraseCount(): number {
  return PHRASE_COUNT + ALIAS_PHRASE_ENTRIES.length;
}

export function getVocabularyByCategory() {
  return SIGN_DICTIONARY.reduce<Record<string, typeof SIGN_DICTIONARY>>((groups, entry) => {
    const bucket = groups[entry.category] ?? [];
    bucket.push(entry);
    groups[entry.category] = bucket;
    return groups;
  }, {});
}

export function getSpeechContextualStrings(language: TextLanguage): string[] {
  if (language === 'ta') {
    return Array.from(
      new Set(SIGN_DICTIONARY.flatMap((entry) => entry.tamilAliases))
    ).slice(0, 200);
  }

  if (language === 'mixed') {
    return Array.from(
      new Set(
        SIGN_DICTIONARY.flatMap((entry) => [
          ...entry.englishAliases,
          ...entry.tamilAliases,
        ])
      )
    ).slice(0, 200);
  }

  return Array.from(
    new Set(
      SIGN_DICTIONARY.flatMap((entry) => [
        ...entry.englishAliases,
        ...entry.tamilAliases,
      ])
    )
  ).slice(0, 200);
}
