export const SIGN_IDS = [
  'HELLO',
  'HI',
  'GOOD',
  'BAD',
  'THANK_YOU',
  'PLEASE',
  'SORRY',
  'YES',
  'NO',
  'HELP',
  'WATER',
  'FOOD',
  'HOME',
  'STOP',
  'COME',
  'GO',
  'HOW',
  'YOU',
  'I',
  'ME',
  'MY',
  'NAME',
  'WHAT',
  'WHERE',
  'DOCTOR',
  'HOSPITAL',
  'FRIEND',
  'FAMILY',
  'HAPPY',
  'SAD',
  'LOVE',
  'FINE',
  'GOODBYE',
  'CAN',
  'UNDERSTAND',
  'KNOW',
  'DO',
  'NEED',
  'WHEN',
  'WHY',
  'WHO',
  'MORNING',
  'AFTERNOON',
  'EVENING',
  'NIGHT',
  'TODAY',
  'TOMORROW',
  'YESTERDAY',
  'TIME',
  'MOTHER',
  'FATHER',
  'BROTHER',
  'SISTER',
  'CHILD',
  'TEACHER',
  'SCHOOL',
  'MARKET',
  'BATHROOM',
  'BUS',
  'TRAIN',
  'PHONE',
  'MONEY',
  'BOOK',
  'MEDICINE',
  'WORK',
  'SIT',
  'STAND',
  'SLEEP',
  'WAKE',
  'WALK',
  'RUN',
  'GIVE',
  'TAKE',
  'OPEN',
  'CLOSE',
  'WAIT',
  'SEE',
  'LISTEN',
  'SPEAK',
  'HUNGRY',
  'THIRSTY',
  'SICK',
  'PAIN',
  'TIRED',
  'ANGRY',
  'AFRAID',
] as const;

export type SignId = (typeof SIGN_IDS)[number];

export type SignCategory =
  | 'greeting'
  | 'courtesy'
  | 'response'
  | 'question'
  | 'people'
  | 'place'
  | 'need'
  | 'action'
  | 'emotion'
  | 'time'
  | 'object'
  | 'health'
  | 'education'
  | 'transport';

export type TextLanguage = 'en' | 'ta' | 'mixed';

export type DetectedScript = 'latin' | 'tamil' | 'mixed';

export type SignVerificationStatus = 'verified' | 'prototype-unverified';

export type SignEntry = {
  id: SignId;
  label: string;
  category: SignCategory;
  meaning: string;
  englishAliases: string[];
  tamilAliases: string[];
  /** Key into SIGN_ANIMATIONS. Null means vocabulary-only (no animation yet). */
  animationKey: string | null;
  verification: SignVerificationStatus;
  /** Short description of the authored movement. */
  movementNotes: string;
};

export type PhraseEntry = {
  /** Normalized phrase alternatives. */
  phrases: string[];
  signs: SignId[];
  language: TextLanguage;
};

export type IntentType =
  | 'greeting'
  | 'question'
  | 'request'
  | 'statement'
  | 'gratitude'
  | 'apology'
  | 'farewell'
  | 'command';

export type HandShape =
  | 'open'
  | 'flat'
  | 'fist'
  | 'point'
  | 'thumbUp'
  | 'cupped'
  | 'w'
  | 'l'
  | 'y'
  | 'hook';

export type AvatarExpression =
  | 'neutral'
  | 'friendly'
  | 'happy'
  | 'sad'
  | 'question'
  | 'concerned'
  | 'pleading'
  | 'serious';

export type Point = {
  x: number;
  y: number;
};

export type AvatarPose = {
  leftHand: Point;
  rightHand: Point;
  bodyLeanX: number;
  bodyLeanY: number;
  leftShape: HandShape;
  rightShape: HandShape;
  leftWristAngle: number;
  rightWristAngle: number;
  headTilt: number;
  headNod: number;
  leftShoulderRaise: number;
  rightShoulderRaise: number;
  expression: AvatarExpression;
};

export type PoseOverrides = Partial<AvatarPose>;

export type SignKeyframe = {
  /** Normalized clip position, 0..1. */
  at: number;
  pose: PoseOverrides;
};

export type SignAnimationDefinition = {
  key: string;
  label: string;
  durationMs: number;
  keyframes: SignKeyframe[];
  description: string;
  source: string;
  license: string;
  verification: SignVerificationStatus;
};

export type SignTokenSource = 'phrase' | 'word' | 'unknown';

export type SignToken = {
  index: number;
  /** Text that produced this token (word, matched phrase, or unknown word). */
  input: string;
  signId: SignId | null;
  label: string;
  vocabularySupported: boolean;
  animationAvailable: boolean;
  animationKey: string | null;
  source: SignTokenSource;
  matchedPhrase?: string;
  note?: string;
};

export type LanguageDetection = {
  language: TextLanguage;
  script: DetectedScript;
  romanizedTamil: boolean;
  confidence: number;
  tamilTokenCount: number;
  englishTokenCount: number;
};

export type ClauseAnalysis = {
  text: string;
  language: TextLanguage;
  intent: IntentType;
  tokenStart: number;
  /** Exclusive end index into TranslationResult.tokens. */
  tokenEnd: number;
  signLabels: string[];
};

export type TranslationResult = {
  inputText: string;
  normalizedText: string;
  language: TextLanguage;
  languageLabel: string;
  script: DetectedScript;
  romanizedTamil: boolean;
  tokens: SignToken[];
  clauses: ClauseAnalysis[];
  intents: IntentType[];
  unsupportedWords: string[];
  omittedWords: string[];
  pendingAnimationSigns: SignId[];
  phraseMatches: string[];
  supportedAnimationCount: number;
  unsupportedCount: number;
  hasSupportedSigns: boolean;
  partial: boolean;
  disclaimer: string;
};

export type TimelineSegmentKind = 'sign' | 'transition';

export type TimelineSegment = {
  index: number;
  /** Index among playable sign segments only. Null for transitions. */
  signIndex: number | null;
  tokenIndex: number;
  token: SignToken;
  kind: TimelineSegmentKind;
  startMs: number;
  endMs: number;
  durationMs: number;
  /** Authored clip for sign segments; null for transitions. */
  animation: SignAnimationDefinition | null;
  /** Progress window inside the authored clip, used to skip rest bookends. */
  clipStart: number;
  clipEnd: number;
  /** Interpolation endpoints for transition segments. */
  fromPose: AvatarPose | null;
  toPose: AvatarPose | null;
};

export type SequenceTimeline = {
  tokens: SignToken[];
  segments: TimelineSegment[];
  totalDurationMs: number;
};

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'finished';

export type HistoryEntry = {
  id: number;
  sourceText: string;
  language: TextLanguage;
  signLabels: string[];
  supportedCount: number;
  unsupportedCount: number;
  createdAt: number;
};
