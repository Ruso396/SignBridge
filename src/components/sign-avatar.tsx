import { G, Circle, Ellipse, Line, Path, Rect, Svg } from 'react-native-svg';

import {
  AVATAR_GEOMETRY,
  AVATAR_HEIGHT,
  AVATAR_WIDTH,
  computeAvatarJoints,
} from '@/services/avatarPoseService';
import type { AvatarExpression, AvatarPose, HandShape, Point } from '@/types/sign';

const SKIN = '#D8A078';
const SKIN_SHADOW = '#B87C58';
const SKIN_LIGHT = '#E9BE99';
const HAIR = '#242B29';
const HAIR_LIGHT = '#36403D';
const SHIRT = '#0F766E';
const SHIRT_DARK = '#0B5B55';
const COLLAR = '#E7F4F1';
const PANTS = '#334155';
const PANTS_DARK = '#263242';
const SHOE = '#1F2937';
const MOUTH = '#7C2D2D';
const BROW = '#3A2A22';

type SignAvatarProps = {
  pose: AvatarPose;
};

type FingerSegment = { x1: number; y1: number; x2: number; y2: number };
type CurvedFingerPath = { d: string };

const OPEN_FINGERS: FingerSegment[] = [
  { x1: -5, y1: -4, x2: -8, y2: -17 },
  { x1: -1.5, y1: -5, x2: -2.5, y2: -21 },
  { x1: 2, y1: -5, x2: 2.5, y2: -20 },
  { x1: 5.5, y1: -3, x2: 7.5, y2: -15 },
];

const FLAT_FINGERS: FingerSegment[] = [
  { x1: -5, y1: -4, x2: -4.5, y2: -18 },
  { x1: -1.5, y1: -5, x2: -1.5, y2: -21 },
  { x1: 2, y1: -5, x2: 2, y2: -20 },
  { x1: 5.5, y1: -3, x2: 5.5, y2: -17 },
];

function Finger({ x1, y1, x2, y2 }: FingerSegment) {
  return (
    <G>
      <Line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={SKIN_SHADOW}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <Line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={SKIN}
        strokeWidth={3.4}
        strokeLinecap="round"
      />
    </G>
  );
}

function CurvedFinger({ d }: CurvedFingerPath) {
  return (
    <G>
      <Path d={d} stroke={SKIN_SHADOW} strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path d={d} stroke={SKIN} strokeWidth={3.4} strokeLinecap="round" fill="none" />
    </G>
  );
}

function Hand({ point, shape, angle }: { point: Point; shape: HandShape; angle: number }) {
  return (
    <G transform={`translate(${point.x} ${point.y}) rotate(${angle})`}>
      <Ellipse cx={1} cy={3} rx={9} ry={10} fill="#000000" opacity={0.1} />
      <Ellipse
        cx={0}
        cy={0}
        rx={8.6}
        ry={9.6}
        fill={SKIN}
        stroke={SKIN_SHADOW}
        strokeWidth={1}
      />

      {shape === 'open' && (
        <>
          {OPEN_FINGERS.map((finger) => (
            <Finger key={`open-${finger.x2}`} {...finger} />
          ))}
          <Finger x1={-6} y1={2} x2={-13} y2={-5} />
          <Circle cx={0} cy={2} r={2.2} fill={SKIN_LIGHT} opacity={0.55} />
        </>
      )}

      {shape === 'flat' && (
        <>
          {FLAT_FINGERS.map((finger) => (
            <Finger key={`flat-${finger.x2}`} {...finger} />
          ))}
          <Finger x1={-6} y1={2} x2={-10} y2={-3} />
        </>
      )}

      {shape === 'fist' && (
        <>
          <Path
            d="M-6 2 Q-1 4 6 0"
            stroke={SKIN_SHADOW}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M-6 2 Q-1 4 6 0"
            stroke={SKIN}
            strokeWidth={3.4}
            strokeLinecap="round"
            fill="none"
          />
          <Line x1={-5} y1={-3} x2={4} y2={-2} stroke={SKIN_LIGHT} strokeWidth={1.2} opacity={0.7} />
        </>
      )}

      {shape === 'point' && (
        <>
          <Finger x1={0} y1={-4} x2={0} y2={-22} />
          <Finger x1={-6} y1={2} x2={-9} y2={-3} />
        </>
      )}

      {shape === 'thumbUp' && (
        <>
          <Finger x1={-1} y1={-2} x2={-2} y2={-21} />
          <Path
            d="M-6 1 Q0 4 6 0"
            stroke={SKIN}
            strokeWidth={3.6}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}

      {shape === 'cupped' && (
        <>
          <CurvedFinger d="M-5 -4 Q-9 -13 -6 -18" />
          <CurvedFinger d="M-1.5 -5 Q-2 -16 -1 -20" />
          <CurvedFinger d="M2 -5 Q3 -15 3 -19" />
          <CurvedFinger d="M5.5 -3 Q8 -12 6.5 -15" />
          <CurvedFinger d="M-5 2 Q-11 -1 -10 -8" />
        </>
      )}

      {shape === 'w' && (
        <>
          <Finger x1={-5} y1={-4} x2={-6} y2={-18} />
          <Finger x1={-1.5} y1={-5} x2={-2} y2={-21} />
          <Finger x1={2} y1={-5} x2={2.5} y2={-19} />
          <Path
            d="M-6 2 Q-1 4 5 0"
            stroke={SKIN}
            strokeWidth={3.4}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}

      {shape === 'l' && (
        <>
          <Finger x1={0} y1={-4} x2={0} y2={-22} />
          <Finger x1={-5} y1={2} x2={-12} y2={-7} />
        </>
      )}

      {shape === 'y' && (
        <>
          <Finger x1={-5} y1={2} x2={-11} y2={-7} />
          <Finger x1={5} y1={-3} x2={8} y2={-16} />
        </>
      )}

      {shape === 'hook' && (
        <>
          <CurvedFinger d="M0 -4 Q3 -13 0 -20 Q-3 -23 -7 -20" />
          <Path
            d="M-6 2 Q-1 4 5 0"
            stroke={SKIN}
            strokeWidth={3.4}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}

      <Circle cx={0} cy={8} r={3} fill={SKIN_LIGHT} opacity={0.55} />
    </G>
  );
}

function Face({ expression }: { expression: AvatarExpression }) {
  const browPaths = (() => {
    switch (expression) {
      case 'question':
        return ['M112 49 Q119 45 126 49', 'M134 49 Q141 45 148 49'];
      case 'sad':
        return ['M112 55 Q119 49 126 51', 'M134 51 Q141 49 148 55'];
      case 'concerned':
      case 'pleading':
        return ['M112 53 Q119 49 126 51', 'M134 51 Q141 49 148 53'];
      case 'serious':
        return ['M112 53 L126 53', 'M134 53 L148 53'];
      case 'happy':
        return ['M112 51 Q119 47 126 51', 'M134 51 Q141 47 148 51'];
      default:
        return ['M112 52 Q119 50 126 52', 'M134 52 Q141 50 148 52'];
    }
  })();

  return (
    <G>
      {/* ears */}
      <Circle cx={101} cy={68} r={6} fill={SKIN} stroke={SKIN_SHADOW} strokeWidth={1} />
      <Circle cx={159} cy={68} r={6} fill={SKIN} stroke={SKIN_SHADOW} strokeWidth={1} />
      <Circle cx={101} cy={68} r={2.5} fill={SKIN_SHADOW} opacity={0.45} />
      <Circle cx={159} cy={68} r={2.5} fill={SKIN_SHADOW} opacity={0.45} />

      {/* head */}
      <Circle
        cx={AVATAR_GEOMETRY.head.x}
        cy={AVATAR_GEOMETRY.head.y}
        r={AVATAR_GEOMETRY.head.radius}
        fill={SKIN}
        stroke={SKIN_SHADOW}
        strokeWidth={1.2}
      />

      {/* hair */}
      <Path
        d="M102 64 Q104 35 130 32 Q156 35 158 64 Q150 46 130 46 Q110 46 102 64 Z"
        fill={HAIR}
      />
      <Path
        d="M108 48 Q118 37 132 38 Q146 39 152 50 Q140 42 126 43 Q116 43 108 48 Z"
        fill={HAIR_LIGHT}
        opacity={0.85}
      />

      {/* eyes */}
      <Ellipse cx={119} cy={64} rx={2.2} ry={2.7} fill={HAIR} />
      <Ellipse cx={141} cy={64} rx={2.2} ry={2.7} fill={HAIR} />
      <Circle cx={119.7} cy={63.2} r={0.7} fill="#FFFFFF" opacity={0.85} />
      <Circle cx={141.7} cy={63.2} r={0.7} fill="#FFFFFF" opacity={0.85} />

      {/* brows */}
      <Path d={browPaths[0]} stroke={BROW} strokeWidth={2} strokeLinecap="round" fill="none" />
      <Path d={browPaths[1]} stroke={BROW} strokeWidth={2} strokeLinecap="round" fill="none" />

      {/* nose */}
      <Path d="M130 66 Q128 71 131 72" stroke={SKIN_SHADOW} strokeWidth={1.4} fill="none" />

      {/* mouth */}
      {expression === 'happy' && (
        <Path
          d="M118 76 Q130 90 142 76 Q130 83 118 76 Z"
          fill={MOUTH}
          stroke={MOUTH}
          strokeWidth={1.4}
        />
      )}
      {(expression === 'friendly' || expression === 'question') && (
        <Path
          d={expression === 'question' ? 'M122 82 Q130 85 138 82' : 'M120 78 Q130 86 140 78'}
          stroke={MOUTH}
          strokeWidth={2.4}
          strokeLinecap="round"
          fill="none"
        />
      )}
      {expression === 'question' && <Ellipse cx={130} cy={82} rx={3.4} ry={3.8} fill={MOUTH} />}
      {expression === 'sad' && (
        <Path
          d="M120 84 Q130 76 140 84"
          stroke={MOUTH}
          strokeWidth={2.4}
          strokeLinecap="round"
          fill="none"
        />
      )}
      {expression === 'concerned' && (
        <Path
          d="M122 82 Q130 79 138 82"
          stroke={MOUTH}
          strokeWidth={2.2}
          strokeLinecap="round"
          fill="none"
        />
      )}
      {expression === 'pleading' && (
        <Path
          d="M123 81 Q130 84 137 81"
          stroke={MOUTH}
          strokeWidth={2.2}
          strokeLinecap="round"
          fill="none"
        />
      )}
      {expression === 'serious' && (
        <Line x1={122} y1={81} x2={138} y2={81} stroke={MOUTH} strokeWidth={2.2} strokeLinecap="round" />
      )}
      {expression === 'neutral' && (
        <Path
          d="M122 80 Q130 82 138 80"
          stroke={MOUTH}
          strokeWidth={2.2}
          strokeLinecap="round"
          fill="none"
        />
      )}

      {expression === 'happy' && (
        <>
          <Ellipse cx={111} cy={73} rx={4} ry={2.2} fill="#E88A78" opacity={0.26} />
          <Ellipse cx={149} cy={73} rx={4} ry={2.2} fill="#E88A78" opacity={0.26} />
        </>
      )}
    </G>
  );
}

function Arm({
  shoulder,
  elbow,
  hand,
  wristAngle,
  shape,
}: {
  shoulder: Point;
  elbow: Point;
  hand: Point;
  wristAngle: number;
  shape: HandShape;
}) {
  return (
    <G>
      <Line
        x1={shoulder.x}
        y1={shoulder.y}
        x2={elbow.x}
        y2={elbow.y}
        stroke={SHIRT_DARK}
        strokeWidth={19}
        strokeLinecap="round"
      />
      <Line
        x1={shoulder.x}
        y1={shoulder.y}
        x2={elbow.x}
        y2={elbow.y}
        stroke={SHIRT}
        strokeWidth={16}
        strokeLinecap="round"
      />
      <Circle cx={elbow.x} cy={elbow.y} r={7.5} fill={SHIRT} />
      <Line
        x1={elbow.x}
        y1={elbow.y}
        x2={hand.x}
        y2={hand.y}
        stroke={SKIN_SHADOW}
        strokeWidth={13.5}
        strokeLinecap="round"
      />
      <Line
        x1={elbow.x}
        y1={elbow.y}
        x2={hand.x}
        y2={hand.y}
        stroke={SKIN}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <Hand point={hand} shape={shape} angle={wristAngle} />
    </G>
  );
}

export function SignAvatar({ pose }: SignAvatarProps) {
  const joints = computeAvatarJoints(pose);

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${AVATAR_WIDTH} ${AVATAR_HEIGHT}`}>
      {/* ground shadow */}
      <Ellipse cx={130} cy={326} rx={62} ry={8} fill="#0F172A" opacity={0.12} />

      {/* legs and shoes */}
      <Rect x={114} y={202} width={14} height={94} rx={7} fill={PANTS_DARK} />
      <Rect x={132} y={202} width={14} height={94} rx={7} fill={PANTS} />
      <Ellipse cx={121} cy={302} rx={11} ry={5.5} fill={SHOE} />
      <Ellipse cx={139} cy={302} rx={11} ry={5.5} fill={SHOE} />

      {/* torso */}
      <G transform={`translate(${pose.bodyLeanX} ${pose.bodyLeanY})`}>
        <Path
          d="M100 118 Q130 104 160 118 L156 202 Q130 212 104 202 Z"
          fill={SHIRT}
          stroke={SHIRT_DARK}
          strokeWidth={2}
        />
        <Path
          d="M108 122 Q130 112 152 122 L150 160 Q130 168 110 160 Z"
          fill={SHIRT_DARK}
          opacity={0.28}
        />
        <Path
          d="M118 114 Q130 126 142 114 Q136 108 130 108 Q124 108 118 114 Z"
          fill={COLLAR}
        />
        {/* neck */}
        <Rect x={124} y={89} width={12} height={22} rx={5} fill={SKIN} />
      </G>

      {/* head and face */}
      <G transform={`translate(${pose.bodyLeanX * 0.7} ${pose.headNod + pose.bodyLeanY * 0.35}) rotate(${pose.headTilt} 130 82)`}>
        <Face expression={pose.expression} />
      </G>

      {/* arms and hands */}
      <Arm
        shoulder={joints.left.shoulder}
        elbow={joints.left.elbow}
        hand={joints.left.hand}
        wristAngle={pose.leftWristAngle}
        shape={pose.leftShape}
      />
      <Arm
        shoulder={joints.right.shoulder}
        elbow={joints.right.elbow}
        hand={joints.right.hand}
        wristAngle={pose.rightWristAngle}
        shape={pose.rightShape}
      />
    </Svg>
  );
}
