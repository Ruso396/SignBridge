/// <reference types="node" />
/**
 * Runtime verification for the phrase-first translation engine, the authored
 * animation registry, and the timeline sampler.
 *
 * Run with: npx tsx scripts/verify-engine.ts
 */
import assert from 'node:assert/strict';

import { ANIMATION_COUNT, getSignAnimation, SIGN_ANIMATIONS } from '@/data/signAnimationMap';
import { SIGN_DICTIONARY } from '@/data/signDictionary';
import {
  MAX_TRANSITION_DURATION_MS,
  MIN_SIGN_DURATION_MS,
  TRANSITION_DURATION_MS,
  buildTimeline,
  formatDurationMs,
  getSignClipRange,
  getTransitionDurationMs,
  sampleTimeline,
  advancePlaybackPosition,
} from '@/services/animationPlayerService';
import {
  REST_POSE,
  lerpPose,
  poseHasMovement,
  posesApproximatelyEqual,
  resolvePose,
  sampleSignAnimation,
} from '@/services/avatarPoseService';
import {
  getVocabularySize,
  translateToSigns,
} from '@/services/signTranslationService';

let checks = 0;

function check(label: string, fn: () => void) {
  fn();
  checks += 1;
  console.log(`  PASS  ${label}`);
}

function labelsFor(input: string) {
  return translateToSigns(input).tokens.map((token) => token.label);
}

console.log('\nTranslation engine');
check('"Hi, how are you?" -> HI HOW YOU', () => {
  assert.deepEqual(labelsFor('Hi, how are you?'), ['HI', 'HOW', 'YOU']);
});
check('"Please help me" -> PLEASE HELP ME', () => {
  assert.deepEqual(labelsFor('Please help me'), ['PLEASE', 'HELP', 'ME']);
});
check('"Thank you" -> THANK YOU', () => {
  assert.deepEqual(labelsFor('Thank you'), ['THANK YOU']);
});
check('"I am fine" -> I FINE', () => {
  assert.deepEqual(labelsFor('I am fine'), ['I', 'FINE']);
});
check('"What is your name?" -> YOU NAME WHAT', () => {
  assert.deepEqual(labelsFor('What is your name?'), ['YOU', 'NAME', 'WHAT']);
});
check('Tamil "நன்றி" -> THANK YOU', () => {
  assert.deepEqual(labelsFor('நன்றி'), ['THANK YOU']);
});
check('Tamil "தயவுசெய்து உதவுங்கள்" -> PLEASE HELP ME', () => {
  assert.deepEqual(labelsFor('தயவுசெய்து உதவுங்கள்'), ['PLEASE', 'HELP', 'ME']);
});
check('Tamil "நான் மகிழ்ச்சி" -> I HAPPY', () => {
  assert.deepEqual(labelsFor('நான் மகிழ்ச்சி'), ['I', 'HAPPY']);
});
check('Punctuation and casing are normalized', () => {
  assert.deepEqual(labelsFor('  HELLO!!!   How   are you?? '), ['HELLO', 'HOW', 'YOU']);
});
check('Unsupported word is reported, not invented', () => {
  const result = translateToSigns('banana');
  assert.equal(result.tokens.length, 1);
  assert.equal(result.tokens[0].vocabularySupported, false);
  assert.equal(result.tokens[0].animationAvailable, false);
  assert.equal(result.tokens[0].signId, null);
  assert.deepEqual(result.unsupportedWords, ['banana']);
  assert.equal(result.hasSupportedSigns, false);
});
check('Mixed supported and unsupported input keeps both', () => {
  const result = translateToSigns('hello banana');
  assert.deepEqual(result.tokens.map((token) => token.label), ['HELLO', 'BANANA']);
  assert.equal(result.supportedAnimationCount, 1);
  assert.equal(result.unsupportedCount, 1);
  assert.deepEqual(result.unsupportedWords, ['banana']);
});
check('Phrase match is recorded for the UI', () => {
  const result = translateToSigns('please help me');
  assert.ok(result.phraseMatches.length > 0);
  assert.match(result.phraseMatches[0], /please help me/);
});

console.log('\nVocabulary and animation registry');
check('Vocabulary size is reported', () => {
  assert.equal(getVocabularySize(), SIGN_DICTIONARY.length);
  assert.ok(getVocabularySize() >= 30);
});
check('Every vocabulary entry has an animation', () => {
  for (const entry of SIGN_DICTIONARY) {
    assert.ok(
      getSignAnimation(entry.animationKey),
      `Missing animation for ${entry.id} (${entry.animationKey})`
    );
  }
});
check('Every vocabulary entry is explicitly marked prototype-unverified', () => {
  for (const entry of SIGN_DICTIONARY) {
    assert.equal(entry.verification, 'prototype-unverified', entry.id);
    assert.ok(entry.movementNotes.length > 0, entry.id);
  }
});
check('Animation registry contains authored clips', () => {
  assert.equal(ANIMATION_COUNT, Object.keys(SIGN_ANIMATIONS).length);
  assert.ok(ANIMATION_COUNT >= 30);
  for (const [key, definition] of Object.entries(SIGN_ANIMATIONS)) {
    assert.ok(definition.durationMs > 0, `${key} duration`);
    assert.ok(definition.keyframes.length >= 2, `${key} keyframes`);
  }
});

console.log('\nTimeline and sampling');
const supportedTimeline = buildTimeline(translateToSigns('hello').tokens);
const mixedTimeline = buildTimeline(translateToSigns('hello banana').tokens);
const sentenceTimeline = buildTimeline(translateToSigns('Good morning, how are you?').tokens);
const unsupportedTimeline = buildTimeline(translateToSigns('banana').tokens);

const signSegments = (timeline: ReturnType<typeof buildTimeline>) =>
  timeline.segments.filter((segment) => segment.kind === 'sign');
const transitionSegments = (timeline: ReturnType<typeof buildTimeline>) =>
  timeline.segments.filter((segment) => segment.kind === 'transition');

check('Timeline has one sign segment per playable token', () => {
  assert.equal(signSegments(supportedTimeline).length, 1);
  assert.equal(signSegments(mixedTimeline).length, 1);
  assert.equal(signSegments(sentenceTimeline).length, 4);
  assert.equal(unsupportedTimeline.segments.length, 0);
});
check('Unsupported token is skipped from the avatar timeline', () => {
  assert.deepEqual(
    signSegments(mixedTimeline).map((segment) => segment.tokenIndex),
    [0]
  );
  assert.equal(mixedTimeline.totalDurationMs, supportedTimeline.totalDurationMs);
});
check('Every segment boundary is contiguous', () => {
  sentenceTimeline.segments.forEach((segment, index) => {
    if (index > 0) {
      assert.equal(segment.startMs, sentenceTimeline.segments[index - 1].endMs);
    }
  });
  assert.equal(
    sentenceTimeline.totalDurationMs,
    sentenceTimeline.segments.reduce((total, segment) => total + segment.durationMs, 0)
  );
});
check('Sign segments use trimmed authored windows', () => {
  for (const segment of signSegments(sentenceTimeline)) {
    assert.ok(segment.animation, `missing animation for ${segment.token.label}`);
    const range = getSignClipRange(segment.animation);
    assert.equal(segment.clipStart, range.start);
    assert.equal(segment.clipEnd, range.end);
    assert.ok(segment.clipStart >= 0 && segment.clipEnd <= 1);
    assert.ok(segment.clipEnd > segment.clipStart);
    assert.ok(segment.durationMs >= MIN_SIGN_DURATION_MS);
  }
});
check('Every authored clip trims rest bookends', () => {
  for (const animation of Object.values(SIGN_ANIMATIONS)) {
    const range = getSignClipRange(animation);
    assert.ok(
      range.start > 0 && range.end < 1,
      `${animation.key} keeps rest bookends: ${range.start}..${range.end}`
    );
  }
});
check('Every authored clip samples visible movement', () => {
  for (const animation of Object.values(SIGN_ANIMATIONS)) {
    const range = getSignClipRange(animation);
    const sample = sampleSignAnimation(animation, (range.start + range.end) / 2);
    assert.ok(poseHasMovement(sample), `${animation.key} is static at mid-clip`);
  }
});
check('Authored clips are not duplicates of each other', () => {
  const signatures = new Set<string>();
  for (const animation of Object.values(SIGN_ANIMATIONS)) {
    const signature = JSON.stringify(
      animation.keyframes.map((frame) => [frame.at, resolvePose(frame.pose)])
    );
    assert.ok(!signatures.has(signature), `${animation.key} duplicates another clip`);
    signatures.add(signature);
  }
});
check('Continuous sentence blends between signs without a rest reset', () => {
  const transitions = transitionSegments(sentenceTimeline);
  const signs = signSegments(sentenceTimeline);

  assert.ok(transitions.length >= 1);
  // The first blend may start at rest; every later blend must leave from the
  // previous sign's exit pose, and only the final settle may return to rest.
  assert.ok(posesApproximatelyEqual(transitions[0].fromPose!, REST_POSE));
  for (const transition of transitions.slice(0, -1)) {
    assert.ok(
      !posesApproximatelyEqual(transition.toPose!, REST_POSE),
      'mid-sentence transition resets to rest'
    );
  }
  for (let index = 1; index < sentenceTimeline.segments.length; index += 1) {
    const previous = sentenceTimeline.segments[index - 1];
    const current = sentenceTimeline.segments[index];
    assert.ok(
      posesApproximatelyEqual(previous.toPose!, current.fromPose!),
      `pose jumps at segment ${index}`
    );
  }
  assert.ok(posesApproximatelyEqual(transitions.at(-1)!.toPose!, REST_POSE));
  assert.ok(signs.length === 4);
});
check('Sampling at 0 ms selects the entry blend and the neutral pose', () => {
  const sample = sampleTimeline(mixedTimeline, 0);
  assert.equal(sample.segment?.index, 0);
  assert.equal(sample.overallProgress, 0);
  assert.equal(sample.signProgress, 0);
  assert.ok(posesApproximatelyEqual(sample.pose, REST_POSE));
});
check('Sampling at the end clamps to the settle segment and 100% progress', () => {
  const sample = sampleTimeline(sentenceTimeline, sentenceTimeline.totalDurationMs + 5000);
  assert.equal(sample.segment?.kind, 'transition');
  assert.ok(posesApproximatelyEqual(sample.pose, REST_POSE));
  assert.equal(sample.overallProgress, 1);
  assert.equal(sample.signProgress, 1);
});
check('Authored poses change across a sign (animation is not static)', () => {
  const firstSign = signSegments(supportedTimeline)[0];
  const start = sampleTimeline(supportedTimeline, firstSign.startMs).pose;
  const middle = sampleTimeline(
    supportedTimeline,
    firstSign.startMs + firstSign.durationMs / 2
  ).pose;
  assert.notDeepEqual(start, middle);
});
check('Transition poses are eased between the endpoint poses', () => {
  const transition = transitionSegments(sentenceTimeline)[0];
  const midpoint = transition.startMs + transition.durationMs / 2;
  const sample = sampleTimeline(sentenceTimeline, midpoint);
  assert.deepEqual(
    sample.pose,
    lerpPose(transition.fromPose!, transition.toPose!, 0.5)
  );
});
check('Transition duration scales with hand travel and stays bounded', () => {
  const still = { ...REST_POSE };
  const far = { ...REST_POSE, rightHand: { x: REST_POSE.rightHand.x - 200, y: REST_POSE.rightHand.y } };

  const stillDuration = getTransitionDurationMs(REST_POSE, still);
  const farDuration = getTransitionDurationMs(REST_POSE, far);

  assert.equal(stillDuration, TRANSITION_DURATION_MS);
  assert.ok(farDuration > stillDuration);
  assert.ok(stillDuration >= TRANSITION_DURATION_MS);
  assert.ok(farDuration <= MAX_TRANSITION_DURATION_MS);
  // Every real cross-sign blend must also respect the bounds.
  for (const transition of transitionSegments(sentenceTimeline)) {
    assert.ok(transition.durationMs >= TRANSITION_DURATION_MS);
    assert.ok(transition.durationMs <= MAX_TRANSITION_DURATION_MS);
  }
});
check('Sampling is deterministic', () => {
  const position = supportedTimeline.totalDurationMs / 3;
  assert.deepEqual(
    sampleTimeline(supportedTimeline, position).pose,
    sampleTimeline(supportedTimeline, position).pose
  );
});
check('Empty timeline is safe', () => {
  const sample = sampleTimeline(null, 500);
  assert.equal(sample.segment, null);
  assert.equal(sample.overallProgress, 0);
});

console.log('\nPlayback maths');
check('Duration formatter is stable', () => {
  assert.equal(formatDurationMs(0), '0.0s');
  assert.equal(formatDurationMs(1500), '1.5s');
});
check('Playback speed scales elapsed time', () => {
  assert.equal(advancePlaybackPosition(0, 1000, 1, 5000), 1000);
  assert.equal(advancePlaybackPosition(0, 1000, 0.5, 5000), 500);
  assert.equal(advancePlaybackPosition(0, 1000, 2, 5000), 2000);
  assert.equal(advancePlaybackPosition(1000, 500, 1.5, 5000), 1750);
});
check('Playback position clamps at both ends', () => {
  assert.equal(advancePlaybackPosition(4990, 100, 1, 5000), 5000);
  assert.equal(advancePlaybackPosition(0, -50, 1, 5000), 0);
});
check('Pause holds position and resume continues from it', () => {
  const pausedAt = advancePlaybackPosition(600, 250, 1, sentenceTimeline.totalDurationMs);
  const stillPaused = advancePlaybackPosition(pausedAt, 0, 1, sentenceTimeline.totalDurationMs);
  const resumed = advancePlaybackPosition(pausedAt, 100, 1, sentenceTimeline.totalDurationMs);
  assert.equal(stillPaused, pausedAt);
  assert.equal(resumed, pausedAt + 100);
});
check('Replay and stop both begin at the same neutral frame', () => {
  const replayFrame = sampleTimeline(sentenceTimeline, 0);
  const stopFrame = sampleTimeline(sentenceTimeline, 0);
  assert.deepEqual(replayFrame, stopFrame);
  assert.equal(replayFrame.overallProgress, 0);
});
check('Consecutive translations do not mutate earlier timelines', () => {
  const first = buildTimeline(translateToSigns('thank you').tokens);
  const snapshot = JSON.stringify(first);
  const second = buildTimeline(translateToSigns('I need help').tokens);
  assert.equal(JSON.stringify(first), snapshot);
  assert.ok(second.totalDurationMs > 0);
  assert.notEqual(second.totalDurationMs, 0);
});

console.log(`\nAll ${checks} engine checks passed.\n`);
