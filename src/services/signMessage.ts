import { getSignAnimation } from '@/data/signAnimationMap';
import { SIGN_BY_ID } from '@/data/signDictionary';
import { buildTimeline } from '@/services/animationPlayerService';
import type {
  SignSequencePayload,
  SignSequenceToken,
} from '@/types/chat';
import type { SignId, SignToken, TranslationResult } from '@/types/sign';

export const SIGN_SEQUENCE_VERSION = 'signbridge.sign-sequence.v1';
export const SIGN_SEQUENCE_PAYLOAD_VERSION = 1;

const MAX_TOKENS = 200;

/**
 * Converts the existing translation result into the wire payload.
 *
 * Reuses the shipped sign engine unchanged: token order, labels, animation
 * availability and clip keys all come from translateToSigns(), and the playback
 * duration is computed with the same buildTimeline() the player uses.
 */
export function buildSignSequence(result: TranslationResult): SignSequencePayload {
  const tokens: SignSequenceToken[] = result.tokens.slice(0, MAX_TOKENS).map((token, index) => ({
    index,
    input: token.input,
    signId: token.signId,
    label: token.label,
    animationKey: token.animationKey,
    animationAvailable: token.animationAvailable,
    vocabularySupported: token.vocabularySupported,
    source: token.source,
    matchedPhrase: token.matchedPhrase ?? null,
  }));

  const clips = Array.from(
    new Set(
      tokens
        .filter((token) => token.animationAvailable && token.animationKey)
        .map((token) => token.animationKey as string)
    )
  );

  const supportedCount = tokens.filter((token) => token.animationAvailable).length;

  return {
    version: SIGN_SEQUENCE_PAYLOAD_VERSION,
    sequenceVersion: SIGN_SEQUENCE_VERSION,
    text: result.inputText,
    language: result.language,
    targetSignLanguage: 'isl',
    tokens,
    clips,
    supportedCount,
    unsupportedCount: tokens.length - supportedCount,
    totalDurationMs: buildTimeline(result.tokens).totalDurationMs,
  };
}

export function isSignSequencePayload(value: unknown): value is SignSequencePayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<SignSequencePayload>;

  return (
    typeof candidate.text === 'string' &&
    Array.isArray(candidate.tokens) &&
    candidate.tokens.length > 0 &&
    candidate.tokens.every(
      (token) =>
        token &&
        typeof token === 'object' &&
        typeof token.input === 'string' &&
        typeof token.label === 'string' &&
        (token.animationKey === null || typeof token.animationKey === 'string')
    )
  );
}

function resolveSignId(raw: SignSequenceToken['signId']): SignId | null {
  if (!raw) {
    return null;
  }

  return raw in SIGN_BY_ID ? raw : null;
}

export type DecodedSignSequence = {
  tokens: SignToken[];
  playableCount: number;
  unsupportedCount: number;
  missingAnimations: string[];
  /** True when the receiver lacks at least one clip the sender had. */
  degraded: boolean;
};

/**
 * Rebuilds player-ready SignTokens from a stored payload.
 *
 * An animation key is only treated as playable when this build actually has
 * that clip. A message whose clip is missing renders honestly as unsupported
 * instead of waving a generic animation or claiming a translation.
 */
export function decodeSignSequence(payload: SignSequencePayload | null): DecodedSignSequence {
  if (!payload || !Array.isArray(payload.tokens)) {
    return {
      tokens: [],
      playableCount: 0,
      unsupportedCount: 0,
      missingAnimations: [],
      degraded: false,
    };
  }

  const missing: string[] = [];

  const tokens: SignToken[] = payload.tokens.map((token, index) => {
    const animation = getSignAnimation(token.animationKey);
    const senderHadAnimation = Boolean(token.animationAvailable && token.animationKey);
    const animationAvailable = Boolean(animation && senderHadAnimation);

    if (senderHadAnimation && !animationAvailable && token.animationKey) {
      missing.push(token.animationKey);
    }

    return {
      index,
      input: token.input,
      signId: resolveSignId(token.signId),
      label: token.label || token.input.toUpperCase(),
      vocabularySupported: Boolean(token.vocabularySupported),
      animationAvailable,
      animationKey: animationAvailable ? token.animationKey : null,
      source: token.source ?? 'unknown',
      matchedPhrase: token.matchedPhrase ?? undefined,
      note: animationAvailable
        ? undefined
        : 'This sign animation is not available in this build of SignBridge.',
    };
  });

  const playableCount = tokens.filter((token) => token.animationAvailable).length;

  return {
    tokens,
    playableCount,
    unsupportedCount: tokens.length - playableCount,
    missingAnimations: Array.from(new Set(missing)),
    degraded: missing.length > 0,
  };
}

export function describeSignSequence(payload: SignSequencePayload): string {
  const playable = payload.tokens.filter((token) => token.animationAvailable).length;
  const labels = payload.tokens.map((token) => token.label).slice(0, 8).join(' · ');

  return `${playable} sign${playable === 1 ? '' : 's'}${labels ? `: ${labels}` : ''}`;
}
