import type { DetectedScript, LanguageDetection, TextLanguage } from '@/types/sign';
import {
  hasLatinLetters,
  hasTamilScript,
  normalizeText,
} from '@/utils/textNormalization';
import {
  isRomanTamilToken,
  normalizeRomanTamilToken,
} from '@/utils/tamilTransliteration';

function splitNormalizedTokens(input: string): string[] {
  const normalized = normalizeText(input);
  return normalized.length > 0 ? normalized.split(' ') : [];
}

/**
 * Detects the input language without asking the user to choose one.
 *
 * - Tamil script is authoritative for Tamil.
 * - Romanized Tamil is detected from a curated vocabulary of Tamil chat words.
 * - A sentence that mixes Tamil and English is labelled "mixed".
 * - English is the fallback.
 */
export function detectLanguage(input: string): LanguageDetection {
  const trimmed = input.trim();

  if (trimmed.length === 0) {
    return {
      language: 'en',
      script: 'latin',
      romanizedTamil: false,
      confidence: 0,
      tamilTokenCount: 0,
      englishTokenCount: 0,
    };
  }

  const tokens = splitNormalizedTokens(trimmed);
  let tamilScriptTokens = 0;
  let latinTokens = 0;
  let romanTamilTokens = 0;
  let englishTokens = 0;

  for (const token of tokens) {
    if (/[\u0B80-\u0BFF]/u.test(token)) {
      tamilScriptTokens += 1;
      continue;
    }

    if (!/[a-z]/i.test(token)) {
      continue;
    }

    latinTokens += 1;
    const canonical = normalizeRomanTamilToken(token);
    if (isRomanTamilToken(token) || isRomanTamilToken(canonical)) {
      romanTamilTokens += 1;
    } else {
      englishTokens += 1;
    }
  }

  const hasTamil = hasTamilScript(trimmed) || tamilScriptTokens > 0;
  const hasLatin = hasLatinLetters(trimmed) || latinTokens > 0;

  let language: TextLanguage;
  let script: DetectedScript;
  let confidence: number;

  if (hasTamil && hasLatin) {
    language = 'mixed';
    script = 'mixed';
    confidence = 0.9;
  } else if (hasTamil) {
    language = 'ta';
    script = 'tamil';
    confidence = 0.98;
  } else if (romanTamilTokens > 0 && englishTokens === 0) {
    language = 'ta';
    script = 'latin';
    confidence = 0.82;
  } else if (romanTamilTokens > 0 && englishTokens > 0) {
    language = 'mixed';
    script = 'latin';
    confidence = 0.72;
  } else {
    language = 'en';
    script = 'latin';
    confidence = 0.9;
  }

  return {
    language,
    script,
    romanizedTamil: language === 'ta' && script === 'latin',
    confidence,
    tamilTokenCount: tamilScriptTokens + romanTamilTokens,
    englishTokenCount: englishTokens,
  };
}

export function getLanguageLabel(detection: LanguageDetection): string {
  if (detection.language === 'mixed') {
    return 'Mixed English / Tamil';
  }

  if (detection.language === 'ta') {
    return detection.romanizedTamil ? 'Tamil (romanized)' : 'Tamil';
  }

  return 'English';
}
