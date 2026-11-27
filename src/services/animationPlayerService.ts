import { getSignAnimation } from '@/data/signAnimationMap';
import {
  REST_POSE,
  clamp,
  easeInOutCubic,
  lerpPose,
  poseHasMovement,
  posesApproximatelyEqual,
  resolvePose,
  sampleSignAnimation,
} from '@/services/avatarPoseService';
import type {
  AvatarPose,
  SequenceTimeline,
  SignAnimationDefinition,
  SignToken,
  TimelineSegment,
} from '@/types/sign';

export const PLAYBACK_SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEED_OPTIONS)[number];

/** Minimum cross-sign blend time. Short enough to avoid dead air. */
export const TRANSITION_DURATION_MS = 200;
/** Longest blend used when one arm has to travel across the torso. */
export const MAX_TRANSITION_DURATION_MS = 340;
/** Final blend back to the neutral pose after the last sign. */
export const SETTLE_DURATION_MS = 240;
/** A trimmed clip is never allowed to flash by faster than this. */
export const MIN_SIGN_DURATION_MS = 420;

/**
 * Blends scale with hand travel so a short wrist shift does not linger while a
 * full arm relocation still stays smooth. Both arms are considered.
 */
export function getTransitionDurationMs(from: AvatarPose, to: AvatarPose): number {
  const travel = Math.max(
    Math.hypot(from.leftHand.x - to.leftHand.x, from.leftHand.y - to.leftHand.y),
    Math.hypot(from.rightHand.x - to.rightHand.x, from.rightHand.y - to.rightHand.y)
  );

  return Math.round(
    clamp(TRANSITION_DURATION_MS + travel * 2, TRANSITION_DURATION_MS, MAX_TRANSITION_DURATION_MS)
  );
}

export type SignClipRange = {
  /** Normalized clip progress where meaningful movement starts. */
  start: number;
  /** Normalized clip progress where meaningful movement ends. */
  end: number;
};

/**
 * Authored clips deliberately begin and end at the neutral pose so they can be
 * concatenated. Playing those rest bookends as part of every sign is what made
 * the avatar reset between words, so the timeline only uses the moving window.
 */
export function getSignClipRange(animation: SignAnimationDefinition): SignClipRange {
  const frames = animation.keyframes;

  if (frames.length < 2) {
    return { start: 0, end: 1 };
  }

  let firstActive = -1;
  let lastActive = -1;

  frames.forEach((frame, index) => {
    if (!poseHasMovement(resolvePose(frame.pose))) {
      return;
    }

    if (firstActive === -1) {
      firstActive = index;
    }

    lastActive = index;
  });

  if (firstActive === -1) {
    // A clip with no body movement cannot be animated; keep the full window so
    // the sampler stays deterministic and the verification suite can flag it.
    return { start: frames[0].at, end: frames[frames.length - 1].at };
  }

  let start = frames[firstActive].at;
  let end = frames[lastActive].at;

  if (end - start < 0.08) {
    // Single active keyframe: hold a small window around it so the motion is
    // visible instead of flashing for one frame.
    const firstAt = frames[0].at;
    const lastAt = frames[frames.length - 1].at;
    start = Math.max(firstAt, start - 0.06);
    end = Math.min(lastAt, end + 0.06);
  }

  return { start, end };
}

/**
 * Builds one continuous playback timeline from the playable tokens only.
 *
 * The timeline interleaves short blends with the moving part of each authored
 * clip, so a sentence plays as a single performance instead of isolated clips
 * that each return to rest. Unsupported words stay visible in the sequence
 * list and are reported in the UI, but they do not create silent gaps. Every
 * segment keeps the original `tokenIndex` so highlighting stays in sync.
 */
export function buildTimeline(tokens: SignToken[]): SequenceTimeline {
  const segments: TimelineSegment[] = [];
  let elapsed = 0;
  let signIndex = 0;
  let previousExitPose: AvatarPose = REST_POSE;
  let lastPlayableToken: { token: SignToken; tokenIndex: number } | null = null;

  const pushSegment = ({
    token,
    tokenIndex,
    kind,
    durationMs,
    animation,
    clipStart,
    clipEnd,
    fromPose,
    toPose,
  }: Omit<TimelineSegment, 'index' | 'startMs' | 'endMs' | 'signIndex'>) => {
    segments.push({
      index: segments.length,
      signIndex: kind === 'sign' ? signIndex : null,
      tokenIndex,
      token,
      kind,
      startMs: elapsed,
      endMs: elapsed + durationMs,
      durationMs,
      animation,
      clipStart,
      clipEnd,
      fromPose,
      toPose,
    });
    elapsed += durationMs;
  };

  for (const [tokenIndex, token] of tokens.entries()) {
    const animation = token.animationAvailable
      ? getSignAnimation(token.animationKey)
      : null;

    if (!animation) {
      continue;
    }

    const range = getSignClipRange(animation);
    const entryPose = sampleSignAnimation(animation, range.start);
    const exitPose = sampleSignAnimation(animation, range.end);

    if (!posesApproximatelyEqual(previousExitPose, entryPose)) {
      pushSegment({
        token,
        tokenIndex,
        kind: 'transition',
        durationMs: getTransitionDurationMs(previousExitPose, entryPose),
        animation: null,
        clipStart: 0,
        clipEnd: 0,
        fromPose: previousExitPose,
        toPose: entryPose,
      });
    }

    const clipSpan = Math.max(0.12, range.end - range.start);
    const signDuration = Math.max(
      MIN_SIGN_DURATION_MS,
      Math.round(animation.durationMs * clipSpan)
    );

    pushSegment({
      token,
      tokenIndex,
      kind: 'sign',
      durationMs: signDuration,
      animation,
      clipStart: range.start,
      clipEnd: range.end,
      fromPose: entryPose,
      toPose: exitPose,
    });

    signIndex += 1;
    previousExitPose = exitPose;
    lastPlayableToken = { token, tokenIndex };
  }

  if (
    lastPlayableToken !== null &&
    !posesApproximatelyEqual(previousExitPose, REST_POSE)
  ) {
    pushSegment({
      token: lastPlayableToken.token,
      tokenIndex: lastPlayableToken.tokenIndex,
      kind: 'transition',
      durationMs: Math.max(
        SETTLE_DURATION_MS,
        getTransitionDurationMs(previousExitPose, REST_POSE)
      ),
      animation: null,
      clipStart: 0,
      clipEnd: 0,
      fromPose: previousExitPose,
      toPose: REST_POSE,
    });
  }

  return {
    tokens,
    segments,
    totalDurationMs: elapsed,
  };
}

export type TimelineSample = {
  segment: TimelineSegment | null;
  pose: AvatarPose;
  overallProgress: number;
  signProgress: number;
};

export function sampleTimeline(
  timeline: SequenceTimeline | null,
  positionMs: number
): TimelineSample {
  if (!timeline || timeline.segments.length === 0 || timeline.totalDurationMs <= 0) {
    return {
      segment: null,
      pose: REST_POSE,
      overallProgress: 0,
      signProgress: 0,
    };
  }

  const clampedPosition = clamp(positionMs, 0, timeline.totalDurationMs);
  const lastSegment = timeline.segments[timeline.segments.length - 1];
  const segment =
    timeline.segments.find((candidate) => clampedPosition < candidate.endMs) ??
    lastSegment;

  const overallProgress = clampedPosition / timeline.totalDurationMs;
  const signProgress = clamp(
    (clampedPosition - segment.startMs) / segment.durationMs,
    0,
    1
  );

  if (segment.kind === 'transition' && segment.fromPose && segment.toPose) {
    return {
      segment,
      pose: lerpPose(segment.fromPose, segment.toPose, easeInOutCubic(signProgress)),
      overallProgress,
      signProgress,
    };
  }

  if (!segment.animation) {
    return {
      segment,
      pose: REST_POSE,
      overallProgress,
      signProgress: 1,
    };
  }

  const clipProgress =
    segment.clipStart + (segment.clipEnd - segment.clipStart) * signProgress;

  return {
    segment,
    pose: sampleSignAnimation(segment.animation, clipProgress),
    overallProgress,
    signProgress,
  };
}

/**
 * Pure helper so speed behaviour can be verified without a browser or device.
 */
export function advancePlaybackPosition(
  positionMs: number,
  elapsedMs: number,
  speed: PlaybackSpeed | number,
  totalDurationMs: number
): number {
  return clamp(positionMs + Math.max(0, elapsedMs) * speed, 0, totalDurationMs);
}

export function formatDurationMs(durationMs: number): string {
  const seconds = Math.max(0, durationMs) / 1000;
  return `${seconds.toFixed(1)}s`;
}
