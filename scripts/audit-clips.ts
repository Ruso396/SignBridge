/// <reference types="node" />
/**
 * Authoring audit for the procedural clip registry.
 *
 * Run with: npx tsx scripts/audit-clips.ts
 *
 * This does not verify ISL linguistic accuracy. It only checks that every clip
 * contains authored movement, uses a deliberate arm selection, and is not a
 * duplicate of another clip.
 */
import { SIGN_ANIMATIONS } from '@/data/signAnimationMap';
import {
  REST_POSE,
  posesApproximatelyEqual,
  resolvePose,
  sampleSignAnimation,
} from '@/services/avatarPoseService';
import { getSignClipRange } from '@/services/animationPlayerService';
import type { AvatarPose, SignAnimationDefinition } from '@/types/sign';

function poseDistance(a: AvatarPose, b: AvatarPose): number {
  return Math.max(
    Math.abs(a.leftHand.x - b.leftHand.x),
    Math.abs(a.leftHand.y - b.leftHand.y),
    Math.abs(a.rightHand.x - b.rightHand.x),
    Math.abs(a.rightHand.y - b.rightHand.y)
  );
}

function clipSignature(animation: SignAnimationDefinition): string {
  return JSON.stringify(
    animation.keyframes.map((frame) => {
      const pose = resolvePose(frame.pose);
      return [
        frame.at,
        Math.round(pose.leftHand.x),
        Math.round(pose.leftHand.y),
        Math.round(pose.rightHand.x),
        Math.round(pose.rightHand.y),
        pose.leftShape,
        pose.rightShape,
        Math.round(pose.leftWristAngle),
        Math.round(pose.rightWristAngle),
        Math.round(pose.headTilt),
        Math.round(pose.headNod),
      ];
    })
  );
}

function armUsage(animation: SignAnimationDefinition): 'left' | 'right' | 'both' | 'none' {
  let left = false;
  let right = false;

  for (const frame of animation.keyframes) {
    const pose = resolvePose(frame.pose);
    if (
      Math.abs(pose.leftHand.x - REST_POSE.leftHand.x) > 1 ||
      Math.abs(pose.leftHand.y - REST_POSE.leftHand.y) > 1 ||
      pose.leftShape !== REST_POSE.leftShape
    ) {
      left = true;
    }
    if (
      Math.abs(pose.rightHand.x - REST_POSE.rightHand.x) > 1 ||
      Math.abs(pose.rightHand.y - REST_POSE.rightHand.y) > 1 ||
      pose.rightShape !== REST_POSE.rightShape
    ) {
      right = true;
    }
  }

  if (left && right) return 'both';
  if (left) return 'left';
  if (right) return 'right';
  return 'none';
}

const entries = Object.values(SIGN_ANIMATIONS);
const signatures = new Map<string, string[]>();
const usage = { left: 0, right: 0, both: 0, none: 0 };
const problems: string[] = [];

for (const animation of entries) {
  const signature = clipSignature(animation);
  signatures.set(signature, [...(signatures.get(signature) ?? []), animation.key]);

  usage[armUsage(animation)] += 1;

  const range = getSignClipRange(animation);
  const start = sampleSignAnimation(animation, range.start);
  const end = sampleSignAnimation(animation, range.end);
  const samples = Array.from({ length: 21 }, (_, index) =>
    sampleSignAnimation(animation, range.start + ((range.end - range.start) * index) / 20)
  );
  const distinctPoses = new Set(samples.map((pose) => JSON.stringify(pose))).size;
  const maxTravel = Math.max(
    ...samples.map((pose) => Math.max(poseDistance(start, pose), poseDistance(REST_POSE, pose)))
  );

  if (posesApproximatelyEqual(start, REST_POSE) && posesApproximatelyEqual(end, REST_POSE)) {
    problems.push(`${animation.key}: clip has no movement outside rest`);
  }
  if (distinctPoses < 4) {
    problems.push(`${animation.key}: only ${distinctPoses} distinct pose(s) across the active window`);
  }
  if (maxTravel < 6) {
    problems.push(`${animation.key}: hand travel is only ${maxTravel.toFixed(1)}px`);
  }
  if (!(range.start >= 0 && range.end <= 1 && range.end > range.start)) {
    problems.push(`${animation.key}: invalid clip range ${range.start}..${range.end}`);
  }
}

const duplicates = [...signatures.entries()].filter(([, keys]) => keys.length > 1);

console.log(`Clips: ${entries.length}`);
console.log(`Arm usage: ${JSON.stringify(usage)}`);
console.log(`Duplicate groups: ${duplicates.length}`);
for (const [, keys] of duplicates) {
  console.log(`  duplicate: ${keys.join(', ')}`);
}
console.log(`Problems: ${problems.length}`);
for (const problem of problems) {
  console.log(`  ${problem}`);
}

if (problems.length > 0) {
  process.exitCode = 1;
}
