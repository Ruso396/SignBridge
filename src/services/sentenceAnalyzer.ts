import {
  APOLOGY_WORDS,
  COMMAND_WORDS,
  FAREWELL_WORDS,
  GRATITUDE_WORDS,
  GREETING_WORDS,
  QUESTION_ENDINGS,
  QUESTION_WORDS,
  REQUEST_WORDS,
} from '@/data/translationRules';
import type { IntentType, LanguageDetection, TextLanguage } from '@/types/sign';
import { detectLanguage } from '@/utils/languageDetection';
import { normalizeText, tokenizeText } from '@/utils/textNormalization';

export type AnalyzedClause = {
  /** Original clause text, trimmed but still readable. */
  text: string;
  normalizedText: string;
  language: TextLanguage;
  intent: IntentType;
  tokens: string[];
};

export type SentenceAnalysis = {
  detection: LanguageDetection;
  clauses: AnalyzedClause[];
};

const CLAUSE_SPLIT_PATTERN = /[.!?;,\n\r\u0964]+/u;

/**
 * Splits a sentence into clauses at punctuation and newlines. Clause-level
 * processing prevents a phrase in one clause from swallowing words in the next
 * one and gives the UI a readable per-clause breakdown.
 */
export function segmentClauses(input: string): string[] {
  return input
    .split(CLAUSE_SPLIT_PATTERN)
    .map((clause) => clause.replace(/\s+/g, ' ').trim())
    .filter((clause) => clause.length > 0 && /[\p{L}\p{M}\p{N}]/u.test(clause));
}

function hasAnyWord(tokens: string[], words: ReadonlySet<string>): boolean {
  return tokens.some((token) => words.has(token));
}

/**
 * Lightweight intent classification. This is used for explanation and for
 * choosing the right phrase rules; it is not a natural-language understanding
 * model and it does not invent signs for unknown intents.
 */
export function detectIntent(rawClause: string): IntentType {
  const normalized = normalizeText(rawClause);
  const tokens = normalized.length > 0 ? normalized.split(' ') : [];

  if (tokens.length === 0) {
    return 'statement';
  }

  const hasQuestionMark = /[?]/u.test(rawClause);
  const lastToken = tokens[tokens.length - 1];

  if (
    hasQuestionMark ||
    hasAnyWord(tokens, QUESTION_WORDS) ||
    QUESTION_ENDINGS.has(lastToken)
  ) {
    return 'question';
  }

  if (hasAnyWord(tokens, FAREWELL_WORDS) || normalized.includes('poi varen') || normalized.includes('poitu varen')) {
    return 'farewell';
  }

  if (hasAnyWord(tokens, GRATITUDE_WORDS)) {
    return 'gratitude';
  }

  if (hasAnyWord(tokens, APOLOGY_WORDS)) {
    return 'apology';
  }

  if (hasAnyWord(tokens, GREETING_WORDS)) {
    return 'greeting';
  }

  if (hasAnyWord(tokens, REQUEST_WORDS)) {
    return 'request';
  }

  if (COMMAND_WORDS.has(tokens[0])) {
    return 'command';
  }

  return 'statement';
}

export function analyzeSentence(input: string): SentenceAnalysis {
  const detection = detectLanguage(input);
  const rawClauses = segmentClauses(input);

  const clauses: AnalyzedClause[] = rawClauses.map((text) => {
    const clauseDetection = detectLanguage(text);
    const language =
      clauseDetection.confidence >= 0.5 ? clauseDetection.language : detection.language;

    return {
      text,
      normalizedText: normalizeText(text),
      language,
      intent: detectIntent(text),
      tokens: tokenizeText(text),
    };
  });

  return { detection, clauses };
}
