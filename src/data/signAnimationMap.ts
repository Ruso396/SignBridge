import type { PoseOverrides, SignAnimationDefinition, SignKeyframe } from '@/types/sign';

import { PROCEDURAL_ANIMATION_LICENSE, PROCEDURAL_ANIMATION_SOURCE } from '@/data/signAssets';

const kf = (at: number, pose: PoseOverrides): SignKeyframe => ({ at, pose });

function animation(
  key: string,
  label: string,
  durationMs: number,
  description: string,
  keyframes: SignKeyframe[]
): SignAnimationDefinition {
  return {
    key,
    label,
    durationMs,
    description,
    keyframes,
    source: PROCEDURAL_ANIMATION_SOURCE,
    license: PROCEDURAL_ANIMATION_LICENSE,
    verification: 'prototype-unverified',
  };
}

/**
 * Authored 2D keyframe clips.
 *
 * These are deliberate, repeatable movement definitions — not random motion.
 * Each clip starts and ends near the neutral pose so clips can be concatenated.
 * They remain prototype approximations until reviewed by Deaf ISL experts.
 */
export const SIGN_ANIMATIONS: Record<string, SignAnimationDefinition> = {
  hello: animation(
    'hello',
    'HELLO / HI',
    1700,
    'Open right hand near the temple, then a small outward wave.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 176, y: 70 },
        rightShape: 'open',
        rightWristAngle: -20,
        headTilt: -4,
        expression: 'friendly',
      }),
      kf(0.38, {
        rightHand: { x: 184, y: 64 },
        rightShape: 'open',
        rightWristAngle: 5,
        headTilt: -2,
        expression: 'friendly',
      }),
      kf(0.58, {
        rightHand: { x: 198, y: 78 },
        rightShape: 'open',
        rightWristAngle: 24,
        headTilt: 2,
        expression: 'friendly',
      }),
      kf(0.78, {
        rightHand: { x: 188, y: 70 },
        rightShape: 'open',
        rightWristAngle: 8,
        headTilt: -1,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),

  good: animation(
    'good',
    'GOOD',
    1600,
    'Flat right hand moves from below the chin outward and down.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 150, y: 108 },
        rightShape: 'flat',
        rightWristAngle: 60,
        expression: 'friendly',
      }),
      kf(0.45, {
        rightHand: { x: 158, y: 132 },
        rightShape: 'flat',
        rightWristAngle: 35,
        headNod: 3,
        expression: 'friendly',
      }),
      kf(0.7, {
        rightHand: { x: 176, y: 154 },
        rightShape: 'flat',
        rightWristAngle: 5,
        headNod: 2,
        expression: 'happy',
      }),
      kf(1, {}),
    ]
  ),

  bad: animation(
    'bad',
    'BAD',
    1700,
    'Flat right hand moves from below the chin down and outward with a concerned face.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 152, y: 110 },
        rightShape: 'flat',
        rightWristAngle: 55,
        expression: 'concerned',
        headTilt: 3,
      }),
      kf(0.5, {
        rightHand: { x: 170, y: 146 },
        rightShape: 'flat',
        rightWristAngle: 20,
        expression: 'sad',
        headTilt: 5,
      }),
      kf(0.72, {
        rightHand: { x: 184, y: 168 },
        rightShape: 'flat',
        rightWristAngle: 0,
        expression: 'sad',
        headTilt: 6,
      }),
      kf(0.9, {
        expression: 'sad',
        headTilt: 4,
      }),
      kf(1, {}),
    ]
  ),

  thank_you: animation(
    'thank_you',
    'THANK YOU',
    1800,
    'Flat right hand starts at the chin and moves forward and down.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 150, y: 102 },
        rightShape: 'flat',
        rightWristAngle: 60,
        expression: 'friendly',
      }),
      kf(0.45, {
        rightHand: { x: 162, y: 118 },
        rightShape: 'flat',
        rightWristAngle: 30,
        headNod: 2,
        expression: 'friendly',
      }),
      kf(0.7, {
        rightHand: { x: 178, y: 145 },
        rightShape: 'flat',
        rightWristAngle: 0,
        headNod: 4,
        expression: 'happy',
      }),
      kf(1, {}),
    ]
  ),

  please: animation(
    'please',
    'PLEASE',
    1900,
    'Flat right hand makes a small circle on the chest.',
    [
      kf(0, {}),
      kf(0.16, {
        rightHand: { x: 150, y: 148 },
        rightShape: 'flat',
        rightWristAngle: 25,
        expression: 'pleading',
      }),
      kf(0.34, {
        rightHand: { x: 160, y: 140 },
        rightShape: 'flat',
        rightWristAngle: 45,
        expression: 'pleading',
      }),
      kf(0.52, {
        rightHand: { x: 152, y: 132 },
        rightShape: 'flat',
        rightWristAngle: 20,
        expression: 'pleading',
      }),
      kf(0.7, {
        rightHand: { x: 142, y: 142 },
        rightShape: 'flat',
        rightWristAngle: -10,
        expression: 'pleading',
      }),
      kf(0.86, {
        rightHand: { x: 144, y: 154 },
        rightShape: 'flat',
        rightWristAngle: 5,
        expression: 'pleading',
      }),
      kf(1, {}),
    ]
  ),

  sorry: animation(
    'sorry',
    'SORRY',
    1800,
    'Fist circles on the chest with a sad expression.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 150, y: 148 },
        rightShape: 'fist',
        expression: 'sad',
      }),
      kf(0.38, {
        rightHand: { x: 160, y: 140 },
        rightShape: 'fist',
        expression: 'sad',
        headTilt: 4,
      }),
      kf(0.58, {
        rightHand: { x: 148, y: 134 },
        rightShape: 'fist',
        expression: 'sad',
        headTilt: 4,
      }),
      kf(0.78, {
        rightHand: { x: 142, y: 148 },
        rightShape: 'fist',
        expression: 'sad',
        headTilt: 2,
      }),
      kf(1, {}),
    ]
  ),

  yes: animation(
    'yes',
    'YES',
    1600,
    'Fist at chest level nods down and up twice.',
    [
      kf(0, {}),
      kf(0.12, {
        rightHand: { x: 158, y: 146 },
        rightShape: 'fist',
        expression: 'friendly',
      }),
      kf(0.28, {
        rightHand: { x: 158, y: 160 },
        rightShape: 'fist',
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.44, {
        rightHand: { x: 158, y: 146 },
        rightShape: 'fist',
        expression: 'friendly',
      }),
      kf(0.6, {
        rightHand: { x: 158, y: 160 },
        rightShape: 'fist',
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.76, {
        rightHand: { x: 158, y: 146 },
        rightShape: 'fist',
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),

  no: animation(
    'no',
    'NO',
    1700,
    'Pointing hand moves side to side twice.',
    [
      kf(0, {}),
      kf(0.12, {
        rightHand: { x: 168, y: 140 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.3, {
        rightHand: { x: 182, y: 140 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.48, {
        rightHand: { x: 154, y: 140 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.66, {
        rightHand: { x: 182, y: 140 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.82, {
        rightHand: { x: 154, y: 140 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.92, {
        rightHand: { x: 168, y: 140 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(1, {}),
    ]
  ),

  help: animation(
    'help',
    'HELP',
    1900,
    'One fist rests on an open palm and both hands lift together.',
    [
      kf(0, {}),
      kf(0.18, {
        leftHand: { x: 116, y: 170 },
        leftShape: 'flat',
        leftWristAngle: 70,
        rightHand: { x: 128, y: 162 },
        rightShape: 'fist',
        expression: 'concerned',
      }),
      kf(0.42, {
        leftHand: { x: 124, y: 150 },
        leftShape: 'flat',
        leftWristAngle: 55,
        rightHand: { x: 136, y: 142 },
        rightShape: 'fist',
        expression: 'concerned',
        headNod: 2,
      }),
      kf(0.62, {
        leftHand: { x: 118, y: 160 },
        leftShape: 'flat',
        leftWristAngle: 65,
        rightHand: { x: 130, y: 152 },
        rightShape: 'fist',
        expression: 'concerned',
      }),
      kf(1, {}),
    ]
  ),

  water: animation(
    'water',
    'WATER',
    1800,
    'W-shaped right hand taps near the mouth twice.',
    [
      kf(0, {}),
      kf(0.16, {
        rightHand: { x: 148, y: 98 },
        rightShape: 'w',
        rightWristAngle: -10,
        expression: 'neutral',
      }),
      kf(0.3, {
        rightHand: { x: 150, y: 108 },
        rightShape: 'w',
        rightWristAngle: -10,
        headNod: 1,
      }),
      kf(0.44, {
        rightHand: { x: 148, y: 98 },
        rightShape: 'w',
        rightWristAngle: -10,
      }),
      kf(0.58, {
        rightHand: { x: 150, y: 108 },
        rightShape: 'w',
        rightWristAngle: -10,
        headNod: 1,
      }),
      kf(0.72, {
        rightHand: { x: 148, y: 98 },
        rightShape: 'w',
        rightWristAngle: -10,
      }),
      kf(1, {}),
    ]
  ),

  food: animation(
    'food',
    'FOOD',
    1800,
    'Cupped right hand taps near the mouth twice.',
    [
      kf(0, {}),
      kf(0.16, {
        rightHand: { x: 148, y: 100 },
        rightShape: 'cupped',
        rightWristAngle: -5,
        expression: 'neutral',
      }),
      kf(0.3, {
        rightHand: { x: 150, y: 110 },
        rightShape: 'cupped',
        rightWristAngle: -5,
        headNod: 1,
      }),
      kf(0.44, {
        rightHand: { x: 148, y: 100 },
        rightShape: 'cupped',
        rightWristAngle: -5,
      }),
      kf(0.58, {
        rightHand: { x: 150, y: 110 },
        rightShape: 'cupped',
        rightWristAngle: -5,
        headNod: 1,
      }),
      kf(0.72, {
        rightHand: { x: 148, y: 100 },
        rightShape: 'cupped',
        rightWristAngle: -5,
      }),
      kf(1, {}),
    ]
  ),

  home: animation(
    'home',
    'HOME',
    1900,
    'Flat right hand moves from the mouth toward the chest.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 148, y: 96 },
        rightShape: 'flat',
        rightWristAngle: 45,
        expression: 'friendly',
      }),
      kf(0.38, {
        rightHand: { x: 166, y: 88 },
        rightShape: 'flat',
        rightWristAngle: 15,
        headTilt: -2,
        expression: 'friendly',
      }),
      kf(0.62, {
        rightHand: { x: 160, y: 128 },
        rightShape: 'flat',
        rightWristAngle: -20,
        expression: 'friendly',
      }),
      kf(0.82, {
        rightHand: { x: 148, y: 152 },
        rightShape: 'flat',
        rightWristAngle: 10,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),

  stop: animation(
    'stop',
    'STOP',
    1600,
    'Flat right hand chops into an open left palm.',
    [
      kf(0, {}),
      kf(0.16, {
        leftHand: { x: 112, y: 158 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 132, y: 138 },
        rightShape: 'flat',
        rightWristAngle: 10,
        expression: 'serious',
      }),
      kf(0.4, {
        leftHand: { x: 112, y: 158 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 118, y: 154 },
        rightShape: 'flat',
        rightWristAngle: 80,
        expression: 'serious',
      }),
      kf(0.58, {
        rightHand: { x: 128, y: 144 },
        rightShape: 'flat',
        rightWristAngle: 25,
        expression: 'serious',
      }),
      kf(0.76, {
        rightHand: { x: 120, y: 155 },
        rightShape: 'flat',
        rightWristAngle: 80,
        expression: 'serious',
      }),
      kf(1, {}),
    ]
  ),

  come: animation(
    'come',
    'COME',
    1700,
    'Open right hand curls inward toward the body.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 188, y: 148 },
        rightShape: 'open',
        rightWristAngle: -20,
        expression: 'friendly',
      }),
      kf(0.36, {
        rightHand: { x: 174, y: 142 },
        rightShape: 'cupped',
        rightWristAngle: -10,
        expression: 'friendly',
      }),
      kf(0.54, {
        rightHand: { x: 190, y: 148 },
        rightShape: 'open',
        rightWristAngle: -20,
        expression: 'friendly',
      }),
      kf(0.72, {
        rightHand: { x: 172, y: 142 },
        rightShape: 'cupped',
        rightWristAngle: -10,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),

  go: animation(
    'go',
    'GO',
    1700,
    'Pointing hand moves forward and away from the body.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 168, y: 146 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(0.45, {
        rightHand: { x: 204, y: 142 },
        rightShape: 'point',
        headNod: 2,
        expression: 'neutral',
      }),
      kf(0.7, {
        rightHand: { x: 198, y: 178 },
        rightShape: 'point',
        headNod: 4,
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),

  how: animation(
    'how',
    'HOW',
    1900,
    'Both cupped hands turn up and move outward with a questioning face.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 110, y: 150 },
        leftShape: 'cupped',
        leftWristAngle: 30,
        rightHand: { x: 150, y: 150 },
        rightShape: 'cupped',
        rightWristAngle: -30,
        headTilt: 4,
        expression: 'question',
      }),
      kf(0.5, {
        leftHand: { x: 86, y: 132 },
        leftShape: 'cupped',
        leftWristAngle: 10,
        rightHand: { x: 174, y: 132 },
        rightShape: 'cupped',
        rightWristAngle: -10,
        headTilt: 7,
        expression: 'question',
      }),
      kf(0.72, {
        leftHand: { x: 92, y: 140 },
        leftShape: 'cupped',
        leftWristAngle: 20,
        rightHand: { x: 168, y: 140 },
        rightShape: 'cupped',
        rightWristAngle: -20,
        headTilt: 5,
        expression: 'question',
      }),
      kf(1, {}),
    ]
  ),

  you: animation(
    'you',
    'YOU',
    1600,
    'Pointing hand extends toward the viewer.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 170, y: 142 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(0.4, {
        rightHand: { x: 186, y: 136 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(0.55, {
        rightHand: { x: 172, y: 142 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(0.7, {
        rightHand: { x: 184, y: 136 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),

  self: animation(
    'self',
    'I / ME',
    1500,
    'Pointing hand touches the speaker’s own chest.',
    [
      kf(0, {}),
      kf(0.22, {
        rightHand: { x: 132, y: 152 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(0.55, {
        rightHand: { x: 128, y: 154 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(0.75, {
        rightHand: { x: 132, y: 152 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),

  my: animation(
    'my',
    'MY',
    1500,
    'Flat hand rests on the chest.',
    [
      kf(0, {}),
      kf(0.22, {
        rightHand: { x: 138, y: 152 },
        rightShape: 'flat',
        rightWristAngle: -70,
        expression: 'friendly',
      }),
      kf(0.65, {
        rightHand: { x: 136, y: 150 },
        rightShape: 'flat',
        rightWristAngle: -70,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),

  name: animation(
    'name',
    'NAME',
    1700,
    'Pointing hand taps an open left palm twice.',
    [
      kf(0, {}),
      kf(0.18, {
        leftHand: { x: 112, y: 160 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 122, y: 150 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(0.34, {
        rightHand: { x: 114, y: 158 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(0.5, {
        rightHand: { x: 122, y: 150 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(0.66, {
        rightHand: { x: 114, y: 158 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(0.82, {
        rightHand: { x: 122, y: 150 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),

  what: animation(
    'what',
    'WHAT',
    1800,
    'Both open hands turn up and move outward.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 110, y: 148 },
        leftShape: 'open',
        leftWristAngle: 30,
        rightHand: { x: 150, y: 148 },
        rightShape: 'open',
        rightWristAngle: -30,
        expression: 'question',
      }),
      kf(0.5, {
        leftHand: { x: 86, y: 132 },
        leftShape: 'open',
        leftWristAngle: 10,
        rightHand: { x: 174, y: 132 },
        rightShape: 'open',
        rightWristAngle: -10,
        headTilt: 5,
        expression: 'question',
      }),
      kf(0.72, {
        leftHand: { x: 92, y: 140 },
        leftShape: 'open',
        leftWristAngle: 20,
        rightHand: { x: 168, y: 140 },
        rightShape: 'open',
        rightWristAngle: -20,
        headTilt: 3,
        expression: 'question',
      }),
      kf(1, {}),
    ]
  ),

  where: animation(
    'where',
    'WHERE',
    1700,
    'Pointing hand waggles side to side with a questioning face.',
    [
      kf(0, {}),
      kf(0.14, {
        rightHand: { x: 176, y: 140 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.3, {
        rightHand: { x: 162, y: 140 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.46, {
        rightHand: { x: 184, y: 140 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.62, {
        rightHand: { x: 162, y: 140 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.78, {
        rightHand: { x: 184, y: 140 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.9, {
        rightHand: { x: 170, y: 140 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(1, {}),
    ]
  ),

  doctor: animation(
    'doctor',
    'DOCTOR',
    1800,
    'Pointing hand taps the inside of the left wrist (pulse point).',
    [
      kf(0, {}),
      kf(0.16, {
        leftHand: { x: 104, y: 170 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 100, y: 166 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.32, {
        rightHand: { x: 102, y: 174 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.46, {
        rightHand: { x: 100, y: 166 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.6, {
        rightHand: { x: 102, y: 174 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.75, {
        rightHand: { x: 100, y: 166 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(1, {}),
    ]
  ),

  hospital: animation(
    'hospital',
    'HOSPITAL',
    1800,
    'Pointing hand traces a cross on the upper arm.',
    [
      kf(0, {}),
      kf(0.16, {
        rightHand: { x: 92, y: 132 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.36, {
        rightHand: { x: 92, y: 150 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.56, {
        rightHand: { x: 84, y: 140 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.72, {
        rightHand: { x: 100, y: 140 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(0.86, {
        rightHand: { x: 92, y: 140 },
        rightShape: 'point',
        expression: 'serious',
      }),
      kf(1, {}),
    ]
  ),

  friend: animation(
    'friend',
    'FRIEND',
    1900,
    'Two hooked index fingers link and pull apart.',
    [
      kf(0, {}),
      kf(0.18, {
        leftHand: { x: 122, y: 150 },
        leftShape: 'point',
        leftWristAngle: 150,
        rightHand: { x: 138, y: 150 },
        rightShape: 'point',
        rightWristAngle: -150,
        expression: 'friendly',
      }),
      kf(0.4, {
        leftHand: { x: 126, y: 148 },
        leftShape: 'point',
        leftWristAngle: 155,
        rightHand: { x: 134, y: 148 },
        rightShape: 'point',
        rightWristAngle: -155,
        expression: 'friendly',
      }),
      kf(0.56, {
        leftHand: { x: 120, y: 148 },
        leftShape: 'point',
        leftWristAngle: 145,
        rightHand: { x: 140, y: 148 },
        rightShape: 'point',
        rightWristAngle: -145,
        expression: 'friendly',
      }),
      kf(0.72, {
        leftHand: { x: 126, y: 148 },
        leftShape: 'point',
        leftWristAngle: 155,
        rightHand: { x: 134, y: 148 },
        rightShape: 'point',
        rightWristAngle: -155,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),

  family: animation(
    'family',
    'FAMILY',
    1900,
    'Both open hands circle outward to include a group.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 112, y: 150 },
        leftShape: 'open',
        leftWristAngle: 20,
        rightHand: { x: 150, y: 150 },
        rightShape: 'open',
        rightWristAngle: -20,
        expression: 'friendly',
      }),
      kf(0.45, {
        leftHand: { x: 88, y: 136 },
        leftShape: 'open',
        leftWristAngle: 5,
        rightHand: { x: 174, y: 136 },
        rightShape: 'open',
        rightWristAngle: -5,
        expression: 'friendly',
      }),
      kf(0.65, {
        leftHand: { x: 82, y: 160 },
        leftShape: 'open',
        leftWristAngle: -10,
        rightHand: { x: 180, y: 160 },
        rightShape: 'open',
        rightWristAngle: 10,
        expression: 'friendly',
      }),
      kf(0.85, {
        leftHand: { x: 100, y: 166 },
        leftShape: 'open',
        leftWristAngle: 10,
        rightHand: { x: 162, y: 166 },
        rightShape: 'open',
        rightWristAngle: -10,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),

  happy: animation(
    'happy',
    'HAPPY',
    1800,
    'Both flat hands brush upward on the chest twice with a smile.',
    [
      kf(0, {}),
      kf(0.14, {
        leftHand: { x: 112, y: 154 },
        leftShape: 'flat',
        leftWristAngle: 20,
        rightHand: { x: 150, y: 154 },
        rightShape: 'flat',
        rightWristAngle: -20,
        expression: 'happy',
      }),
      kf(0.3, {
        leftHand: { x: 108, y: 138 },
        leftShape: 'flat',
        leftWristAngle: 10,
        rightHand: { x: 154, y: 138 },
        rightShape: 'flat',
        rightWristAngle: -10,
        expression: 'happy',
        headNod: 2,
      }),
      kf(0.46, {
        leftHand: { x: 112, y: 154 },
        leftShape: 'flat',
        leftWristAngle: 20,
        rightHand: { x: 150, y: 154 },
        rightShape: 'flat',
        rightWristAngle: -20,
        expression: 'happy',
      }),
      kf(0.62, {
        leftHand: { x: 108, y: 138 },
        leftShape: 'flat',
        leftWristAngle: 10,
        rightHand: { x: 154, y: 138 },
        rightShape: 'flat',
        rightWristAngle: -10,
        expression: 'happy',
        headNod: 2,
      }),
      kf(0.78, {
        leftHand: { x: 112, y: 154 },
        leftShape: 'flat',
        leftWristAngle: 20,
        rightHand: { x: 150, y: 154 },
        rightShape: 'flat',
        rightWristAngle: -20,
        expression: 'happy',
      }),
      kf(1, {}),
    ]
  ),

  sad: animation(
    'sad',
    'SAD',
    1900,
    'Both open hands slide down the face with a sad expression.',
    [
      kf(0, {}),
      kf(0.18, {
        leftHand: { x: 112, y: 96 },
        leftShape: 'open',
        leftWristAngle: 10,
        rightHand: { x: 150, y: 96 },
        rightShape: 'open',
        rightWristAngle: -10,
        expression: 'sad',
        headNod: 4,
      }),
      kf(0.5, {
        leftHand: { x: 108, y: 130 },
        leftShape: 'open',
        leftWristAngle: 0,
        rightHand: { x: 154, y: 130 },
        rightShape: 'open',
        rightWristAngle: 0,
        expression: 'sad',
        headNod: 6,
      }),
      kf(0.75, {
        leftHand: { x: 108, y: 160 },
        leftShape: 'open',
        leftWristAngle: -10,
        rightHand: { x: 154, y: 160 },
        rightShape: 'open',
        rightWristAngle: 10,
        expression: 'sad',
        headNod: 7,
      }),
      kf(0.9, {
        expression: 'sad',
        headNod: 5,
      }),
      kf(1, {}),
    ]
  ),

  love: animation(
    'love',
    'LOVE',
    1800,
    'Both fists cross over the chest in a self-hug.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 140, y: 148 },
        leftShape: 'fist',
        rightHand: { x: 122, y: 148 },
        rightShape: 'fist',
        expression: 'happy',
        headTilt: -3,
      }),
      kf(0.5, {
        leftHand: { x: 136, y: 150 },
        leftShape: 'fist',
        rightHand: { x: 126, y: 150 },
        rightShape: 'fist',
        expression: 'happy',
        headTilt: -3,
      }),
      kf(0.75, {
        leftHand: { x: 140, y: 146 },
        leftShape: 'fist',
        rightHand: { x: 122, y: 146 },
        rightShape: 'fist',
        expression: 'happy',
        headTilt: -4,
      }),
      kf(1, {}),
    ]
  ),

  fine: animation(
    'fine',
    'FINE',
    1800,
    'Flat hand taps the chest, then a thumb-up moves forward.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 140, y: 150 },
        rightShape: 'flat',
        rightWristAngle: -60,
        expression: 'friendly',
      }),
      kf(0.38, {
        rightHand: { x: 142, y: 154 },
        rightShape: 'flat',
        rightWristAngle: -60,
        expression: 'friendly',
      }),
      kf(0.6, {
        rightHand: { x: 170, y: 138 },
        rightShape: 'thumbUp',
        rightWristAngle: -10,
        expression: 'happy',
        headNod: 2,
      }),
      kf(0.8, {
        rightHand: { x: 178, y: 136 },
        rightShape: 'thumbUp',
        rightWristAngle: -5,
        expression: 'happy',
      }),
      kf(1, {}),
    ]
  ),

  // Expanded practical vocabulary. These remain authored prototype
  // approximations until reviewed by Deaf ISL experts.
  goodbye: animation(
    'goodbye',
    'GOODBYE',
    1700,
    'Open right hand waves outward twice at shoulder height.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 182, y: 138 },
        rightShape: 'open',
        rightWristAngle: -15,
        expression: 'friendly',
      }),
      kf(0.36, {
        rightHand: { x: 198, y: 126 },
        rightShape: 'open',
        rightWristAngle: 18,
        expression: 'friendly',
      }),
      kf(0.54, {
        rightHand: { x: 184, y: 138 },
        rightShape: 'open',
        rightWristAngle: -15,
        expression: 'friendly',
      }),
      kf(0.72, {
        rightHand: { x: 198, y: 126 },
        rightShape: 'open',
        rightWristAngle: 18,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  can: animation(
    'can',
    'CAN',
    1600,
    'Both fists at chest level press downward firmly.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 116, y: 142 },
        leftShape: 'fist',
        rightHand: { x: 146, y: 142 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.5, {
        leftHand: { x: 118, y: 166 },
        leftShape: 'fist',
        rightHand: { x: 144, y: 166 },
        rightShape: 'fist',
        expression: 'serious',
        headNod: 3,
      }),
      kf(0.72, {
        leftHand: { x: 116, y: 150 },
        leftShape: 'fist',
        rightHand: { x: 146, y: 150 },
        rightShape: 'fist',
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  understand: animation(
    'understand',
    'UNDERSTAND',
    1800,
    'Right index finger touches the temple, then moves forward and opens.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 158, y: 80 },
        rightShape: 'point',
        rightWristAngle: 40,
        expression: 'friendly',
      }),
      kf(0.4, {
        rightHand: { x: 160, y: 84 },
        rightShape: 'point',
        rightWristAngle: 35,
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.65, {
        rightHand: { x: 176, y: 122 },
        rightShape: 'point',
        rightWristAngle: 10,
        expression: 'friendly',
      }),
      kf(0.82, {
        rightHand: { x: 184, y: 140 },
        rightShape: 'open',
        rightWristAngle: -10,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  know: animation(
    'know',
    'KNOW',
    1600,
    'Right index finger taps the temple twice.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 158, y: 80 },
        rightShape: 'point',
        rightWristAngle: 40,
        expression: 'friendly',
      }),
      kf(0.34, {
        rightHand: { x: 156, y: 88 },
        rightShape: 'point',
        rightWristAngle: 45,
        expression: 'friendly',
      }),
      kf(0.5, {
        rightHand: { x: 158, y: 80 },
        rightShape: 'point',
        rightWristAngle: 40,
        expression: 'friendly',
      }),
      kf(0.66, {
        rightHand: { x: 156, y: 88 },
        rightShape: 'point',
        rightWristAngle: 45,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  do: animation(
    'do',
    'DO',
    1600,
    'Both fists push forward from the chest.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 118, y: 148 },
        leftShape: 'fist',
        rightHand: { x: 146, y: 148 },
        rightShape: 'fist',
        expression: 'neutral',
      }),
      kf(0.5, {
        leftHand: { x: 108, y: 154 },
        leftShape: 'fist',
        rightHand: { x: 156, y: 154 },
        rightShape: 'fist',
        expression: 'neutral',
      }),
      kf(0.72, {
        leftHand: { x: 118, y: 148 },
        leftShape: 'fist',
        rightHand: { x: 146, y: 148 },
        rightShape: 'fist',
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  need: animation(
    'need',
    'NEED',
    1800,
    'Both cupped hands pull inward toward the chest.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 106, y: 146 },
        leftShape: 'cupped',
        leftWristAngle: 25,
        rightHand: { x: 158, y: 146 },
        rightShape: 'cupped',
        rightWristAngle: -25,
        expression: 'pleading',
      }),
      kf(0.55, {
        leftHand: { x: 120, y: 154 },
        leftShape: 'cupped',
        leftWristAngle: 45,
        rightHand: { x: 144, y: 154 },
        rightShape: 'cupped',
        rightWristAngle: -45,
        expression: 'pleading',
        headNod: 3,
      }),
      kf(0.75, {
        leftHand: { x: 116, y: 150 },
        leftShape: 'cupped',
        leftWristAngle: 35,
        rightHand: { x: 148, y: 150 },
        rightShape: 'cupped',
        rightWristAngle: -35,
        expression: 'pleading',
      }),
      kf(1, {}),
    ]
  ),
  when: animation(
    'when',
    'WHEN',
    1800,
    'Pointing hand circles near the face, then turns up in a question.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 168, y: 92 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.38, {
        rightHand: { x: 184, y: 104 },
        rightShape: 'point',
        expression: 'question',
        headTilt: 3,
      }),
      kf(0.55, {
        rightHand: { x: 168, y: 116 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.72, {
        rightHand: { x: 176, y: 84 },
        rightShape: 'point',
        expression: 'question',
        headTilt: 5,
      }),
      kf(1, {}),
    ]
  ),
  why: animation(
    'why',
    'WHY',
    1800,
    'Right hand touches the forehead, then opens forward.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 156, y: 82 },
        rightShape: 'flat',
        rightWristAngle: 50,
        expression: 'question',
      }),
      kf(0.48, {
        rightHand: { x: 170, y: 104 },
        rightShape: 'flat',
        rightWristAngle: 25,
        expression: 'question',
        headTilt: 4,
      }),
      kf(0.72, {
        rightHand: { x: 184, y: 128 },
        rightShape: 'open',
        rightWristAngle: 0,
        expression: 'question',
        headTilt: 6,
      }),
      kf(1, {}),
    ]
  ),
  who: animation(
    'who',
    'WHO',
    1800,
    'Pointing hand circles around the mouth and turns outward.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 152, y: 94 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.36, {
        rightHand: { x: 168, y: 102 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.54, {
        rightHand: { x: 152, y: 112 },
        rightShape: 'point',
        expression: 'question',
      }),
      kf(0.74, {
        rightHand: { x: 182, y: 128 },
        rightShape: 'point',
        expression: 'question',
        headTilt: 5,
      }),
      kf(1, {}),
    ]
  ),
  morning: animation(
    'morning',
    'MORNING',
    1900,
    'Left palm is a horizon; right hand rises like the sun.',
    [
      kf(0, {}),
      kf(0.18, {
        leftHand: { x: 100, y: 160 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 146, y: 176 },
        rightShape: 'flat',
        rightWristAngle: 60,
        expression: 'friendly',
      }),
      kf(0.5, {
        leftHand: { x: 100, y: 156 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 156, y: 132 },
        rightShape: 'flat',
        rightWristAngle: 20,
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.75, {
        leftHand: { x: 100, y: 152 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 166, y: 108 },
        rightShape: 'flat',
        rightWristAngle: 0,
        expression: 'happy',
      }),
      kf(1, {}),
    ]
  ),
  afternoon: animation(
    'afternoon',
    'AFTERNOON',
    1800,
    'Right flat hand moves from overhead down toward the forehead.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 160, y: 70 },
        rightShape: 'flat',
        rightWristAngle: -30,
        expression: 'neutral',
      }),
      kf(0.55, {
        rightHand: { x: 158, y: 94 },
        rightShape: 'flat',
        rightWristAngle: 10,
        expression: 'neutral',
        headNod: 2,
      }),
      kf(0.78, {
        rightHand: { x: 172, y: 118 },
        rightShape: 'flat',
        rightWristAngle: 20,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  evening: animation(
    'evening',
    'EVENING',
    1800,
    'Right flat hand lowers from face height toward the chest.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 162, y: 96 },
        rightShape: 'flat',
        rightWristAngle: 10,
        expression: 'friendly',
      }),
      kf(0.55, {
        rightHand: { x: 158, y: 130 },
        rightShape: 'flat',
        rightWristAngle: 30,
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.78, {
        rightHand: { x: 148, y: 154 },
        rightShape: 'flat',
        rightWristAngle: 50,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  night: animation(
    'night',
    'NIGHT',
    1800,
    'Both flat hands lower over the eyes, then open outward.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 112, y: 96 },
        leftShape: 'flat',
        leftWristAngle: 10,
        rightHand: { x: 148, y: 96 },
        rightShape: 'flat',
        rightWristAngle: -10,
        expression: 'neutral',
      }),
      kf(0.42, {
        leftHand: { x: 116, y: 108 },
        leftShape: 'flat',
        rightHand: { x: 144, y: 108 },
        rightShape: 'flat',
        expression: 'neutral',
        headNod: 2,
      }),
      kf(0.7, {
        leftHand: { x: 96, y: 136 },
        leftShape: 'open',
        rightHand: { x: 164, y: 136 },
        rightShape: 'open',
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  today: animation(
    'today',
    'TODAY',
    1600,
    'Both flat hands press down at waist height.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 116, y: 166 },
        leftShape: 'flat',
        rightHand: { x: 144, y: 166 },
        rightShape: 'flat',
        expression: 'neutral',
      }),
      kf(0.5, {
        leftHand: { x: 116, y: 184 },
        leftShape: 'flat',
        rightHand: { x: 144, y: 184 },
        rightShape: 'flat',
        expression: 'neutral',
        headNod: 2,
      }),
      kf(0.72, {
        leftHand: { x: 116, y: 168 },
        leftShape: 'flat',
        rightHand: { x: 144, y: 168 },
        rightShape: 'flat',
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  tomorrow: animation(
    'tomorrow',
    'TOMORROW',
    1800,
    'Right flat hand moves forward from the chin in a small arc.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 150, y: 100 },
        rightShape: 'flat',
        rightWristAngle: 55,
        expression: 'friendly',
      }),
      kf(0.55, {
        rightHand: { x: 178, y: 112 },
        rightShape: 'flat',
        rightWristAngle: 10,
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.78, {
        rightHand: { x: 190, y: 132 },
        rightShape: 'flat',
        rightWristAngle: -10,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  yesterday: animation(
    'yesterday',
    'YESTERDAY',
    1800,
    'Right flat hand moves backward over the shoulder.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 150, y: 100 },
        rightShape: 'flat',
        rightWristAngle: 55,
        expression: 'neutral',
      }),
      kf(0.55, {
        rightHand: { x: 128, y: 106 },
        rightShape: 'flat',
        rightWristAngle: 80,
        expression: 'neutral',
        headTilt: -2,
      }),
      kf(0.78, {
        rightHand: { x: 116, y: 126 },
        rightShape: 'flat',
        rightWristAngle: 100,
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  time: animation(
    'time',
    'TIME',
    1700,
    'Right index finger taps the left wrist twice.',
    [
      kf(0, {}),
      kf(0.18, {
        leftHand: { x: 108, y: 164 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 118, y: 154 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(0.34, {
        rightHand: { x: 110, y: 164 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(0.5, {
        rightHand: { x: 118, y: 154 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(0.66, {
        rightHand: { x: 110, y: 164 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  mother: animation(
    'mother',
    'MOTHER',
    1800,
    'Flat right hand touches the chin, then the chest.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 150, y: 100 },
        rightShape: 'flat',
        rightWristAngle: 60,
        expression: 'friendly',
      }),
      kf(0.55, {
        rightHand: { x: 142, y: 150 },
        rightShape: 'flat',
        rightWristAngle: -50,
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.75, {
        rightHand: { x: 140, y: 154 },
        rightShape: 'flat',
        rightWristAngle: -55,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  father: animation(
    'father',
    'FATHER',
    1800,
    'Flat right hand touches the forehead, then the chest.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 156, y: 80 },
        rightShape: 'flat',
        rightWristAngle: 50,
        expression: 'friendly',
      }),
      kf(0.55, {
        rightHand: { x: 142, y: 150 },
        rightShape: 'flat',
        rightWristAngle: -50,
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.75, {
        rightHand: { x: 140, y: 154 },
        rightShape: 'flat',
        rightWristAngle: -55,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  brother: animation(
    'brother',
    'BROTHER',
    1800,
    'Two fists sit side by side and move together.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 112, y: 146 },
        leftShape: 'fist',
        rightHand: { x: 148, y: 146 },
        rightShape: 'fist',
        expression: 'friendly',
      }),
      kf(0.5, {
        leftHand: { x: 120, y: 146 },
        leftShape: 'fist',
        rightHand: { x: 140, y: 146 },
        rightShape: 'fist',
        expression: 'friendly',
      }),
      kf(0.68, {
        leftHand: { x: 110, y: 146 },
        leftShape: 'fist',
        rightHand: { x: 150, y: 146 },
        rightShape: 'fist',
        expression: 'friendly',
      }),
      kf(0.84, {
        leftHand: { x: 120, y: 146 },
        leftShape: 'fist',
        rightHand: { x: 140, y: 146 },
        rightShape: 'fist',
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  sister: animation(
    'sister',
    'SISTER',
    1800,
    'Two flat hands sit side by side and move together.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 110, y: 146 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 150, y: 146 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'friendly',
      }),
      kf(0.5, {
        leftHand: { x: 120, y: 146 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 140, y: 146 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'friendly',
      }),
      kf(0.68, {
        leftHand: { x: 110, y: 146 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 150, y: 146 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'friendly',
      }),
      kf(0.84, {
        leftHand: { x: 120, y: 146 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 140, y: 146 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  child: animation(
    'child',
    'CHILD',
    1700,
    'Flat right hand pats downward twice at waist height.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 158, y: 160 },
        rightShape: 'flat',
        rightWristAngle: 30,
        expression: 'friendly',
      }),
      kf(0.34, {
        rightHand: { x: 158, y: 178 },
        rightShape: 'flat',
        rightWristAngle: 50,
        expression: 'friendly',
      }),
      kf(0.5, {
        rightHand: { x: 158, y: 160 },
        rightShape: 'flat',
        rightWristAngle: 30,
        expression: 'friendly',
      }),
      kf(0.66, {
        rightHand: { x: 158, y: 178 },
        rightShape: 'flat',
        rightWristAngle: 50,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  teacher: animation(
    'teacher',
    'TEACHER',
    1800,
    'Right hand moves from the temple forward, as if giving knowledge.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 158, y: 82 },
        rightShape: 'flat',
        rightWristAngle: 50,
        expression: 'friendly',
      }),
      kf(0.55, {
        rightHand: { x: 174, y: 116 },
        rightShape: 'flat',
        rightWristAngle: 15,
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.78, {
        rightHand: { x: 186, y: 140 },
        rightShape: 'open',
        rightWristAngle: -10,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  school: animation(
    'school',
    'SCHOOL',
    1900,
    'Both flat hands form a roof, then open like a book.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 112, y: 140 },
        leftShape: 'flat',
        leftWristAngle: 60,
        rightHand: { x: 148, y: 140 },
        rightShape: 'flat',
        rightWristAngle: -60,
        expression: 'friendly',
      }),
      kf(0.45, {
        leftHand: { x: 106, y: 124 },
        leftShape: 'flat',
        leftWristAngle: 45,
        rightHand: { x: 154, y: 124 },
        rightShape: 'flat',
        rightWristAngle: -45,
        expression: 'friendly',
      }),
      kf(0.7, {
        leftHand: { x: 92, y: 146 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 168, y: 146 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  market: animation(
    'market',
    'MARKET',
    1900,
    'Both flat hands exchange forward and backward, like buying and selling.',
    [
      kf(0, {}),
      kf(0.18, {
        leftHand: { x: 104, y: 150 },
        leftShape: 'flat',
        leftWristAngle: 30,
        rightHand: { x: 156, y: 132 },
        rightShape: 'flat',
        rightWristAngle: -30,
        expression: 'friendly',
      }),
      kf(0.38, {
        leftHand: { x: 96, y: 132 },
        leftShape: 'flat',
        leftWristAngle: 10,
        rightHand: { x: 164, y: 150 },
        rightShape: 'flat',
        rightWristAngle: -10,
        expression: 'friendly',
      }),
      kf(0.58, {
        leftHand: { x: 104, y: 150 },
        leftShape: 'flat',
        leftWristAngle: 30,
        rightHand: { x: 156, y: 132 },
        rightShape: 'flat',
        rightWristAngle: -30,
        expression: 'friendly',
      }),
      kf(0.78, {
        leftHand: { x: 96, y: 132 },
        leftShape: 'flat',
        leftWristAngle: 10,
        rightHand: { x: 164, y: 150 },
        rightShape: 'flat',
        rightWristAngle: -10,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  bathroom: animation(
    'bathroom',
    'BATHROOM',
    1700,
    'Right fist shakes near the waist twice.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 158, y: 176 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.34, {
        rightHand: { x: 146, y: 176 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.5, {
        rightHand: { x: 158, y: 176 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.66, {
        rightHand: { x: 146, y: 176 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(1, {}),
    ]
  ),
  bus: animation(
    'bus',
    'BUS',
    1800,
    'Both fists hold an imaginary steering wheel and turn it.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 112, y: 152 },
        leftShape: 'fist',
        rightHand: { x: 148, y: 152 },
        rightShape: 'fist',
        expression: 'neutral',
      }),
      kf(0.4, {
        leftHand: { x: 104, y: 144 },
        leftShape: 'fist',
        rightHand: { x: 140, y: 160 },
        rightShape: 'fist',
        expression: 'neutral',
      }),
      kf(0.6, {
        leftHand: { x: 120, y: 160 },
        leftShape: 'fist',
        rightHand: { x: 156, y: 144 },
        rightShape: 'fist',
        expression: 'neutral',
      }),
      kf(0.8, {
        leftHand: { x: 112, y: 152 },
        leftShape: 'fist',
        rightHand: { x: 148, y: 152 },
        rightShape: 'fist',
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  train: animation(
    'train',
    'TRAIN',
    1800,
    'Two flat hands move forward in parallel, like rails.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 112, y: 160 },
        leftShape: 'flat',
        leftWristAngle: 60,
        rightHand: { x: 148, y: 160 },
        rightShape: 'flat',
        rightWristAngle: -60,
        expression: 'neutral',
      }),
      kf(0.55, {
        leftHand: { x: 104, y: 136 },
        leftShape: 'flat',
        leftWristAngle: 40,
        rightHand: { x: 156, y: 136 },
        rightShape: 'flat',
        rightWristAngle: -40,
        expression: 'neutral',
        headNod: 2,
      }),
      kf(0.78, {
        leftHand: { x: 100, y: 120 },
        leftShape: 'flat',
        leftWristAngle: 30,
        rightHand: { x: 160, y: 120 },
        rightShape: 'flat',
        rightWristAngle: -30,
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  phone: animation(
    'phone',
    'PHONE',
    1700,
    'Right hand forms a phone at the ear and tilts slightly.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 158, y: 86 },
        rightShape: 'y',
        rightWristAngle: 20,
        expression: 'friendly',
      }),
      kf(0.5, {
        rightHand: { x: 162, y: 88 },
        rightShape: 'y',
        rightWristAngle: 10,
        expression: 'friendly',
      }),
      kf(0.72, {
        rightHand: { x: 156, y: 86 },
        rightShape: 'y',
        rightWristAngle: 25,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  money: animation(
    'money',
    'MONEY',
    1700,
    'Right thumb rubs against the fingertips, as if counting notes.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 156, y: 142 },
        rightShape: 'flat',
        rightWristAngle: 20,
        expression: 'neutral',
      }),
      kf(0.38, {
        rightHand: { x: 158, y: 144 },
        rightShape: 'flat',
        rightWristAngle: 35,
        expression: 'neutral',
      }),
      kf(0.56, {
        rightHand: { x: 156, y: 142 },
        rightShape: 'flat',
        rightWristAngle: 20,
        expression: 'neutral',
      }),
      kf(0.74, {
        rightHand: { x: 158, y: 144 },
        rightShape: 'flat',
        rightWristAngle: 35,
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  book: animation(
    'book',
    'BOOK',
    1800,
    'Both flat palms open outward like a book.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 118, y: 146 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 142, y: 146 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'friendly',
      }),
      kf(0.5, {
        leftHand: { x: 96, y: 140 },
        leftShape: 'flat',
        leftWristAngle: 60,
        rightHand: { x: 164, y: 140 },
        rightShape: 'flat',
        rightWristAngle: -60,
        expression: 'friendly',
      }),
      kf(0.75, {
        leftHand: { x: 108, y: 148 },
        leftShape: 'flat',
        leftWristAngle: 75,
        rightHand: { x: 152, y: 148 },
        rightShape: 'flat',
        rightWristAngle: -75,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  medicine: animation(
    'medicine',
    'MEDICINE',
    1800,
    'Right cupped hand moves to the mouth, then rubs the stomach.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 150, y: 100 },
        rightShape: 'cupped',
        rightWristAngle: -5,
        expression: 'concerned',
      }),
      kf(0.45, {
        rightHand: { x: 150, y: 154 },
        rightShape: 'cupped',
        rightWristAngle: 20,
        expression: 'concerned',
      }),
      kf(0.65, {
        rightHand: { x: 144, y: 170 },
        rightShape: 'cupped',
        rightWristAngle: 35,
        expression: 'concerned',
        headNod: 2,
      }),
      kf(0.82, {
        rightHand: { x: 150, y: 164 },
        rightShape: 'cupped',
        rightWristAngle: 25,
        expression: 'concerned',
      }),
      kf(1, {}),
    ]
  ),
  work: animation(
    'work',
    'WORK',
    1700,
    'Both fists tap together twice in front of the chest.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 114, y: 148 },
        leftShape: 'fist',
        rightHand: { x: 146, y: 148 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.38, {
        leftHand: { x: 122, y: 148 },
        leftShape: 'fist',
        rightHand: { x: 138, y: 148 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.56, {
        leftHand: { x: 114, y: 148 },
        leftShape: 'fist',
        rightHand: { x: 146, y: 148 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.74, {
        leftHand: { x: 122, y: 148 },
        leftShape: 'fist',
        rightHand: { x: 138, y: 148 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(1, {}),
    ]
  ),
  sit: animation(
    'sit',
    'SIT',
    1700,
    'Flat right hand presses downward twice.',
    [
      kf(0, {}),
      kf(0.18, {
        rightHand: { x: 156, y: 140 },
        rightShape: 'flat',
        rightWristAngle: 20,
        expression: 'neutral',
      }),
      kf(0.36, {
        rightHand: { x: 156, y: 162 },
        rightShape: 'flat',
        rightWristAngle: 40,
        expression: 'neutral',
      }),
      kf(0.54, {
        rightHand: { x: 156, y: 140 },
        rightShape: 'flat',
        rightWristAngle: 20,
        expression: 'neutral',
      }),
      kf(0.72, {
        rightHand: { x: 156, y: 162 },
        rightShape: 'flat',
        rightWristAngle: 40,
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  stand: animation(
    'stand',
    'STAND',
    1700,
    'Flat right hand rises from waist to shoulder height.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 156, y: 176 },
        rightShape: 'flat',
        rightWristAngle: 50,
        expression: 'neutral',
      }),
      kf(0.55, {
        rightHand: { x: 164, y: 132 },
        rightShape: 'flat',
        rightWristAngle: 10,
        expression: 'neutral',
        headNod: 2,
      }),
      kf(0.78, {
        rightHand: { x: 168, y: 112 },
        rightShape: 'flat',
        rightWristAngle: 0,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  sleep: animation(
    'sleep',
    'SLEEP',
    1900,
    'Both palms press together beside the cheek; the head tilts.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 122, y: 92 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 138, y: 92 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'neutral',
        headTilt: -6,
      }),
      kf(0.5, {
        leftHand: { x: 124, y: 94 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 136, y: 94 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'neutral',
        headTilt: -10,
        headNod: 3,
      }),
      kf(0.78, {
        leftHand: { x: 122, y: 92 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 138, y: 92 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'neutral',
        headTilt: -8,
      }),
      kf(1, {}),
    ]
  ),
  wake: animation(
    'wake',
    'WAKE',
    1800,
    'Both hands open outward from the face as the head lifts.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 118, y: 100 },
        leftShape: 'flat',
        leftWristAngle: 20,
        rightHand: { x: 142, y: 100 },
        rightShape: 'flat',
        rightWristAngle: -20,
        expression: 'neutral',
        headNod: 4,
      }),
      kf(0.5, {
        leftHand: { x: 92, y: 122 },
        leftShape: 'open',
        rightHand: { x: 168, y: 122 },
        rightShape: 'open',
        expression: 'friendly',
        headNod: -2,
      }),
      kf(0.75, {
        leftHand: { x: 100, y: 132 },
        leftShape: 'open',
        rightHand: { x: 160, y: 132 },
        rightShape: 'open',
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  walk: animation(
    'walk',
    'WALK',
    1700,
    'Two flat hands alternate forward at waist height.',
    [
      kf(0, {}),
      kf(0.18, {
        leftHand: { x: 108, y: 168 },
        leftShape: 'flat',
        leftWristAngle: 60,
        rightHand: { x: 152, y: 148 },
        rightShape: 'flat',
        rightWristAngle: -60,
        expression: 'neutral',
      }),
      kf(0.38, {
        leftHand: { x: 100, y: 148 },
        leftShape: 'flat',
        leftWristAngle: 40,
        rightHand: { x: 160, y: 168 },
        rightShape: 'flat',
        rightWristAngle: -40,
        expression: 'neutral',
      }),
      kf(0.58, {
        leftHand: { x: 108, y: 168 },
        leftShape: 'flat',
        leftWristAngle: 60,
        rightHand: { x: 152, y: 148 },
        rightShape: 'flat',
        rightWristAngle: -60,
        expression: 'neutral',
      }),
      kf(0.78, {
        leftHand: { x: 100, y: 148 },
        leftShape: 'flat',
        leftWristAngle: 40,
        rightHand: { x: 160, y: 168 },
        rightShape: 'flat',
        rightWristAngle: -40,
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  run: animation(
    'run',
    'RUN',
    1600,
    'Both fists pump forward and back quickly.',
    [
      kf(0, {}),
      kf(0.15, {
        leftHand: { x: 104, y: 150 },
        leftShape: 'fist',
        rightHand: { x: 156, y: 170 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.35, {
        leftHand: { x: 116, y: 170 },
        leftShape: 'fist',
        rightHand: { x: 144, y: 146 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.55, {
        leftHand: { x: 104, y: 150 },
        leftShape: 'fist',
        rightHand: { x: 156, y: 170 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.75, {
        leftHand: { x: 116, y: 170 },
        leftShape: 'fist',
        rightHand: { x: 144, y: 146 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(1, {}),
    ]
  ),
  give: animation(
    'give',
    'GIVE',
    1700,
    'Both flat hands extend forward with palms up.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 118, y: 152 },
        leftShape: 'flat',
        leftWristAngle: 20,
        rightHand: { x: 142, y: 152 },
        rightShape: 'flat',
        rightWristAngle: -20,
        expression: 'friendly',
      }),
      kf(0.55, {
        leftHand: { x: 102, y: 146 },
        leftShape: 'flat',
        leftWristAngle: 10,
        rightHand: { x: 158, y: 146 },
        rightShape: 'flat',
        rightWristAngle: -10,
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.78, {
        leftHand: { x: 110, y: 150 },
        leftShape: 'flat',
        leftWristAngle: 15,
        rightHand: { x: 150, y: 150 },
        rightShape: 'flat',
        rightWristAngle: -15,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  take: animation(
    'take',
    'TAKE',
    1700,
    'Both hands pull inward toward the chest.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 102, y: 146 },
        leftShape: 'open',
        rightHand: { x: 158, y: 146 },
        rightShape: 'open',
        expression: 'neutral',
      }),
      kf(0.55, {
        leftHand: { x: 120, y: 154 },
        leftShape: 'fist',
        rightHand: { x: 140, y: 154 },
        rightShape: 'fist',
        expression: 'neutral',
        headNod: 2,
      }),
      kf(0.78, {
        leftHand: { x: 118, y: 150 },
        leftShape: 'fist',
        rightHand: { x: 142, y: 150 },
        rightShape: 'fist',
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  open: animation(
    'open',
    'OPEN',
    1700,
    'Both flat hands start together and move apart.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 122, y: 148 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 138, y: 148 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'neutral',
      }),
      kf(0.55, {
        leftHand: { x: 96, y: 142 },
        leftShape: 'flat',
        leftWristAngle: 60,
        rightHand: { x: 164, y: 142 },
        rightShape: 'flat',
        rightWristAngle: -60,
        expression: 'neutral',
        headNod: 2,
      }),
      kf(0.78, {
        leftHand: { x: 104, y: 146 },
        leftShape: 'flat',
        leftWristAngle: 70,
        rightHand: { x: 156, y: 146 },
        rightShape: 'flat',
        rightWristAngle: -70,
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  close: animation(
    'close',
    'CLOSE',
    1700,
    'Both flat hands start apart and move together.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 96, y: 142 },
        leftShape: 'flat',
        leftWristAngle: 60,
        rightHand: { x: 164, y: 142 },
        rightShape: 'flat',
        rightWristAngle: -60,
        expression: 'neutral',
      }),
      kf(0.55, {
        leftHand: { x: 122, y: 148 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 138, y: 148 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'neutral',
        headNod: 2,
      }),
      kf(0.78, {
        leftHand: { x: 114, y: 146 },
        leftShape: 'flat',
        leftWristAngle: 75,
        rightHand: { x: 146, y: 146 },
        rightShape: 'flat',
        rightWristAngle: -75,
        expression: 'neutral',
      }),
      kf(1, {}),
    ]
  ),
  wait: animation(
    'wait',
    'WAIT',
    1800,
    'Both open hands are held forward and bounce slightly.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 106, y: 144 },
        leftShape: 'open',
        leftWristAngle: 20,
        rightHand: { x: 154, y: 144 },
        rightShape: 'open',
        rightWristAngle: -20,
        expression: 'pleading',
      }),
      kf(0.4, {
        leftHand: { x: 108, y: 152 },
        leftShape: 'open',
        leftWristAngle: 15,
        rightHand: { x: 152, y: 152 },
        rightShape: 'open',
        rightWristAngle: -15,
        expression: 'pleading',
      }),
      kf(0.6, {
        leftHand: { x: 106, y: 144 },
        leftShape: 'open',
        leftWristAngle: 20,
        rightHand: { x: 154, y: 144 },
        rightShape: 'open',
        rightWristAngle: -20,
        expression: 'pleading',
      }),
      kf(0.8, {
        leftHand: { x: 108, y: 152 },
        leftShape: 'open',
        leftWristAngle: 15,
        rightHand: { x: 152, y: 152 },
        rightShape: 'open',
        rightWristAngle: -15,
        expression: 'pleading',
      }),
      kf(1, {}),
    ]
  ),
  see: animation(
    'see',
    'SEE',
    1700,
    'Right index finger moves from the eye forward.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 152, y: 90 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(0.55, {
        rightHand: { x: 178, y: 104 },
        rightShape: 'point',
        expression: 'neutral',
        headNod: 2,
      }),
      kf(0.78, {
        rightHand: { x: 190, y: 118 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  listen: animation(
    'listen',
    'LISTEN',
    1700,
    'Right cupped hand moves behind the ear.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 160, y: 92 },
        rightShape: 'cupped',
        rightWristAngle: 20,
        expression: 'neutral',
      }),
      kf(0.5, {
        rightHand: { x: 166, y: 88 },
        rightShape: 'cupped',
        rightWristAngle: 30,
        expression: 'neutral',
        headTilt: 3,
      }),
      kf(0.72, {
        rightHand: { x: 158, y: 96 },
        rightShape: 'cupped',
        rightWristAngle: 20,
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  speak: animation(
    'speak',
    'SPEAK',
    1700,
    'Right index finger moves forward from the mouth.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 150, y: 96 },
        rightShape: 'point',
        expression: 'neutral',
      }),
      kf(0.55, {
        rightHand: { x: 172, y: 112 },
        rightShape: 'point',
        expression: 'friendly',
        headNod: 2,
      }),
      kf(0.78, {
        rightHand: { x: 186, y: 128 },
        rightShape: 'point',
        expression: 'friendly',
      }),
      kf(1, {}),
    ]
  ),
  hungry: animation(
    'hungry',
    'HUNGRY',
    1800,
    'Right cupped hand circles on the stomach.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 146, y: 162 },
        rightShape: 'cupped',
        rightWristAngle: 30,
        expression: 'concerned',
      }),
      kf(0.38, {
        rightHand: { x: 154, y: 168 },
        rightShape: 'cupped',
        rightWristAngle: 20,
        expression: 'concerned',
      }),
      kf(0.56, {
        rightHand: { x: 146, y: 174 },
        rightShape: 'cupped',
        rightWristAngle: 35,
        expression: 'concerned',
      }),
      kf(0.74, {
        rightHand: { x: 138, y: 166 },
        rightShape: 'cupped',
        rightWristAngle: 40,
        expression: 'concerned',
      }),
      kf(1, {}),
    ]
  ),
  thirsty: animation(
    'thirsty',
    'THIRSTY',
    1800,
    'Right hand touches the throat, then moves toward the mouth.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 150, y: 116 },
        rightShape: 'flat',
        rightWristAngle: 30,
        expression: 'concerned',
      }),
      kf(0.5, {
        rightHand: { x: 150, y: 100 },
        rightShape: 'flat',
        rightWristAngle: 10,
        expression: 'concerned',
        headNod: 2,
      }),
      kf(0.72, {
        rightHand: { x: 158, y: 94 },
        rightShape: 'cupped',
        rightWristAngle: 0,
        expression: 'concerned',
      }),
      kf(1, {}),
    ]
  ),
  sick: animation(
    'sick',
    'SICK',
    1900,
    'Right hand touches the forehead, then the stomach.',
    [
      kf(0, {}),
      kf(0.2, {
        rightHand: { x: 154, y: 84 },
        rightShape: 'flat',
        rightWristAngle: 40,
        expression: 'concerned',
      }),
      kf(0.5, {
        rightHand: { x: 148, y: 164 },
        rightShape: 'flat',
        rightWristAngle: 30,
        expression: 'concerned',
        headNod: 4,
      }),
      kf(0.72, {
        rightHand: { x: 146, y: 170 },
        rightShape: 'cupped',
        rightWristAngle: 35,
        expression: 'concerned',
      }),
      kf(1, {}),
    ]
  ),
  pain: animation(
    'pain',
    'PAIN',
    1700,
    'Both index fingers point toward each other near the body and twist.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 120, y: 156 },
        leftShape: 'point',
        leftWristAngle: 120,
        rightHand: { x: 140, y: 156 },
        rightShape: 'point',
        rightWristAngle: -120,
        expression: 'concerned',
      }),
      kf(0.4, {
        leftHand: { x: 122, y: 152 },
        leftShape: 'point',
        leftWristAngle: 100,
        rightHand: { x: 138, y: 160 },
        rightShape: 'point',
        rightWristAngle: -100,
        expression: 'concerned',
      }),
      kf(0.6, {
        leftHand: { x: 120, y: 160 },
        leftShape: 'point',
        leftWristAngle: 120,
        rightHand: { x: 140, y: 152 },
        rightShape: 'point',
        rightWristAngle: -120,
        expression: 'concerned',
      }),
      kf(0.8, {
        leftHand: { x: 122, y: 156 },
        leftShape: 'point',
        leftWristAngle: 110,
        rightHand: { x: 138, y: 156 },
        rightShape: 'point',
        rightWristAngle: -110,
        expression: 'concerned',
      }),
      kf(1, {}),
    ]
  ),
  tired: animation(
    'tired',
    'TIRED',
    1900,
    'Both hands drop from the shoulders toward the waist with a tired face.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 104, y: 128 },
        leftShape: 'flat',
        leftWristAngle: 40,
        rightHand: { x: 156, y: 128 },
        rightShape: 'flat',
        rightWristAngle: -40,
        expression: 'sad',
      }),
      kf(0.55, {
        leftHand: { x: 94, y: 176 },
        leftShape: 'flat',
        leftWristAngle: 70,
        rightHand: { x: 166, y: 176 },
        rightShape: 'flat',
        rightWristAngle: -70,
        expression: 'sad',
        headNod: 5,
      }),
      kf(0.8, {
        leftHand: { x: 100, y: 184 },
        leftShape: 'flat',
        leftWristAngle: 80,
        rightHand: { x: 160, y: 184 },
        rightShape: 'flat',
        rightWristAngle: -80,
        expression: 'sad',
        headNod: 4,
      }),
      kf(1, {}),
    ]
  ),
  angry: animation(
    'angry',
    'ANGRY',
    1800,
    'Both fists shake at chest level with a serious face.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 118, y: 146 },
        leftShape: 'fist',
        rightHand: { x: 142, y: 146 },
        rightShape: 'fist',
        expression: 'serious',
      }),
      kf(0.36, {
        leftHand: { x: 112, y: 142 },
        leftShape: 'fist',
        rightHand: { x: 148, y: 150 },
        rightShape: 'fist',
        expression: 'serious',
        headTilt: 2,
      }),
      kf(0.52, {
        leftHand: { x: 120, y: 150 },
        leftShape: 'fist',
        rightHand: { x: 140, y: 142 },
        rightShape: 'fist',
        expression: 'serious',
        headTilt: -2,
      }),
      kf(0.68, {
        leftHand: { x: 112, y: 142 },
        leftShape: 'fist',
        rightHand: { x: 148, y: 150 },
        rightShape: 'fist',
        expression: 'serious',
        headTilt: 2,
      }),
      kf(1, {}),
    ]
  ),
  afraid: animation(
    'afraid',
    'AFRAID',
    1800,
    'Both open hands pull back toward the chest with a concerned face.',
    [
      kf(0, {}),
      kf(0.2, {
        leftHand: { x: 100, y: 140 },
        leftShape: 'open',
        rightHand: { x: 160, y: 140 },
        rightShape: 'open',
        expression: 'concerned',
      }),
      kf(0.5, {
        leftHand: { x: 118, y: 152 },
        leftShape: 'open',
        rightHand: { x: 142, y: 152 },
        rightShape: 'open',
        expression: 'concerned',
        headNod: 3,
      }),
      kf(0.75, {
        leftHand: { x: 112, y: 148 },
        leftShape: 'open',
        rightHand: { x: 148, y: 148 },
        rightShape: 'open',
        expression: 'concerned',
      }),
      kf(1, {}),
    ]
  ),
};

export function getSignAnimation(animationKey: string | null | undefined) {
  if (!animationKey) {
    return null;
  }

  return SIGN_ANIMATIONS[animationKey] ?? null;
}

export const ANIMATION_COUNT = Object.keys(SIGN_ANIMATIONS).length;
