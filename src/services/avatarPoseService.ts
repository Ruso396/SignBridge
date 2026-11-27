import type {
  AvatarPose,
  HandShape,
  Point,
  PoseOverrides,
  SignAnimationDefinition,
} from '@/types/sign';

export const AVATAR_WIDTH = 260;
export const AVATAR_HEIGHT = 340;

export const AVATAR_GEOMETRY = {
  head: { x: 130, y: 66, radius: 28 },
  neck: { x: 124, y: 92, width: 12, height: 18 },
  leftShoulder: { x: 98, y: 124 },
  rightShoulder: { x: 162, y: 124 },
  hip: { x: 130, y: 214 },
  upperArmLength: 44,
  forearmLength: 42,
  handRadius: 10,
} as const;

export const REST_POSE: AvatarPose = {
  leftHand: { x: 76, y: 206 },
  rightHand: { x: 184, y: 206 },
  bodyLeanX: 0,
  bodyLeanY: 0,
  leftShape: 'open',
  rightShape: 'open',
  leftWristAngle: 0,
  rightWristAngle: 0,
  headTilt: 0,
  headNod: 0,
  leftShoulderRaise: 0,
  rightShoulderRaise: 0,
  expression: 'neutral',
};

export function resolvePose(overrides: PoseOverrides): AvatarPose {
  const leftHand = {
    x: Number.isFinite(overrides.leftHand?.x) ? overrides.leftHand!.x : REST_POSE.leftHand.x,
    y: Number.isFinite(overrides.leftHand?.y) ? overrides.leftHand!.y : REST_POSE.leftHand.y,
  };
  const rightHand = {
    x: Number.isFinite(overrides.rightHand?.x) ? overrides.rightHand!.x : REST_POSE.rightHand.x,
    y: Number.isFinite(overrides.rightHand?.y) ? overrides.rightHand!.y : REST_POSE.rightHand.y,
  };

  return {
    ...REST_POSE,
    ...overrides,
    leftHand,
    rightHand,
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number): number {
  const safeA = Number.isFinite(a) ? a : 0;
  const safeB = Number.isFinite(b) ? b : safeA;
  return safeA + (safeB - safeA) * clamp(t, 0, 1);
}

function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function switchAtHalf<T>(a: T, b: T, t: number): T {
  return t < 0.5 ? a : b;
}

function lerpShape(a: HandShape, b: HandShape, t: number): HandShape {
  return switchAtHalf(a, b, t);
}

export function poseHasMovement(pose: AvatarPose, epsilon = 0.5): boolean {
  return (
    Math.abs(pose.leftHand.x - REST_POSE.leftHand.x) > epsilon ||
    Math.abs(pose.leftHand.y - REST_POSE.leftHand.y) > epsilon ||
    Math.abs(pose.rightHand.x - REST_POSE.rightHand.x) > epsilon ||
    Math.abs(pose.rightHand.y - REST_POSE.rightHand.y) > epsilon ||
    pose.leftShape !== REST_POSE.leftShape ||
    pose.rightShape !== REST_POSE.rightShape ||
    Math.abs(pose.leftWristAngle - REST_POSE.leftWristAngle) > epsilon ||
    Math.abs(pose.rightWristAngle - REST_POSE.rightWristAngle) > epsilon ||
    Math.abs(pose.headTilt - REST_POSE.headTilt) > epsilon ||
    Math.abs(pose.headNod - REST_POSE.headNod) > epsilon ||
    Math.abs(pose.leftShoulderRaise - REST_POSE.leftShoulderRaise) > epsilon ||
    Math.abs(pose.rightShoulderRaise - REST_POSE.rightShoulderRaise) > epsilon ||
    Math.abs(pose.bodyLeanX - REST_POSE.bodyLeanX) > epsilon ||
    Math.abs(pose.bodyLeanY - REST_POSE.bodyLeanY) > epsilon
  );
}

/**
 * True when two poses are close enough that a dedicated transition would only
 * add dead time. Expressions may snap at a segment boundary.
 */
export function posesApproximatelyEqual(a: AvatarPose, b: AvatarPose, epsilon = 0.5): boolean {
  return (
    Math.abs(a.leftHand.x - b.leftHand.x) <= epsilon &&
    Math.abs(a.leftHand.y - b.leftHand.y) <= epsilon &&
    Math.abs(a.rightHand.x - b.rightHand.x) <= epsilon &&
    Math.abs(a.rightHand.y - b.rightHand.y) <= epsilon &&
    a.leftShape === b.leftShape &&
    a.rightShape === b.rightShape &&
    Math.abs(a.leftWristAngle - b.leftWristAngle) <= epsilon &&
    Math.abs(a.rightWristAngle - b.rightWristAngle) <= epsilon &&
    Math.abs(a.headTilt - b.headTilt) <= epsilon &&
    Math.abs(a.headNod - b.headNod) <= epsilon &&
    Math.abs(a.leftShoulderRaise - b.leftShoulderRaise) <= epsilon &&
    Math.abs(a.rightShoulderRaise - b.rightShoulderRaise) <= epsilon &&
    Math.abs(a.bodyLeanX - b.bodyLeanX) <= epsilon &&
    Math.abs(a.bodyLeanY - b.bodyLeanY) <= epsilon
  );
}

export function lerpPose(a: AvatarPose, b: AvatarPose, t: number): AvatarPose {
  return {
    leftHand: lerpPoint(a.leftHand, b.leftHand, t),
    rightHand: lerpPoint(a.rightHand, b.rightHand, t),
    leftShape: lerpShape(a.leftShape, b.leftShape, t),
    rightShape: lerpShape(a.rightShape, b.rightShape, t),
    leftWristAngle: lerp(a.leftWristAngle, b.leftWristAngle, t),
    rightWristAngle: lerp(a.rightWristAngle, b.rightWristAngle, t),
    headTilt: lerp(a.headTilt, b.headTilt, t),
    headNod: lerp(a.headNod, b.headNod, t),
    leftShoulderRaise: lerp(a.leftShoulderRaise, b.leftShoulderRaise, t),
    rightShoulderRaise: lerp(a.rightShoulderRaise, b.rightShoulderRaise, t),
    bodyLeanX: lerp(a.bodyLeanX, b.bodyLeanX, t),
    bodyLeanY: lerp(a.bodyLeanY, b.bodyLeanY, t),
    expression: switchAtHalf(a.expression, b.expression, t),
  };
}

export function sampleSignAnimation(
  animation: SignAnimationDefinition,
  progress: number
): AvatarPose {
  const frames = animation.keyframes;

  if (frames.length === 0) {
    return REST_POSE;
  }

  const clamped = clamp(progress, 0, 1);

  if (clamped <= frames[0].at) {
    return resolvePose(frames[0].pose);
  }

  const lastFrame = frames[frames.length - 1];
  if (clamped >= lastFrame.at) {
    return resolvePose(lastFrame.pose);
  }

  for (let i = 0; i < frames.length - 1; i += 1) {
    const start = frames[i];
    const end = frames[i + 1];

    if (clamped >= start.at && clamped <= end.at) {
      const span = end.at - start.at;
      const local = span <= 0 ? 1 : (clamped - start.at) / span;
      const eased = easeInOutCubic(local);
      return lerpPose(resolvePose(start.pose), resolvePose(end.pose), eased);
    }
  }

  return resolvePose(lastFrame.pose);
}

export type ArmJoints = {
  shoulder: Point;
  elbow: Point;
  hand: Point;
  upperArmAngle: number;
  forearmAngle: number;
};

/**
 * Two-bone IK. The hand target is authored in avatar coordinates; the elbow is
 * placed on the outside of the arm so poses read naturally on a front view.
 */
export function computeArmJoints(
  shoulder: Point,
  handTarget: Point,
  side: 'left' | 'right'
): ArmJoints {
  const { upperArmLength: l1, forearmLength: l2 } = AVATAR_GEOMETRY;
  const dx = handTarget.x - shoulder.x;
  const dy = handTarget.y - shoulder.y;
  const rawDistance = Math.hypot(dx, dy);
  const unitX = rawDistance === 0 ? 0 : dx / rawDistance;
  const unitY = rawDistance === 0 ? 1 : dy / rawDistance;

  const distance = clamp(rawDistance, Math.abs(l1 - l2) + 0.75, l1 + l2 - 0.75);
  const hand = {
    x: shoulder.x + unitX * distance,
    y: shoulder.y + unitY * distance,
  };

  const along = (l1 * l1 - l2 * l2 + distance * distance) / (2 * distance);
  const height = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const baseX = shoulder.x + unitX * along;
  const baseY = shoulder.y + unitY * along;
  const perpX = -unitY;
  const perpY = unitX;

  const candidateA = { x: baseX + perpX * height, y: baseY + perpY * height };
  const candidateB = { x: baseX - perpX * height, y: baseY - perpY * height };

  const elbow =
    side === 'left'
      ? candidateA.x < candidateB.x
        ? candidateA
        : candidateB
      : candidateA.x > candidateB.x
        ? candidateA
        : candidateB;

  return {
    shoulder,
    elbow,
    hand,
    upperArmAngle: (Math.atan2(elbow.y - shoulder.y, elbow.x - shoulder.x) * 180) / Math.PI,
    forearmAngle: (Math.atan2(hand.y - elbow.y, hand.x - elbow.x) * 180) / Math.PI,
  };
}

export function computeAvatarJoints(pose: AvatarPose) {
  const leftShoulder = {
    x: AVATAR_GEOMETRY.leftShoulder.x + pose.bodyLeanX,
    y: AVATAR_GEOMETRY.leftShoulder.y - pose.leftShoulderRaise + pose.bodyLeanY,
  };
  const rightShoulder = {
    x: AVATAR_GEOMETRY.rightShoulder.x + pose.bodyLeanX,
    y: AVATAR_GEOMETRY.rightShoulder.y - pose.rightShoulderRaise + pose.bodyLeanY,
  };

  return {
    left: computeArmJoints(leftShoulder, pose.leftHand, 'left'),
    right: computeArmJoints(rightShoulder, pose.rightHand, 'right'),
  };
}
