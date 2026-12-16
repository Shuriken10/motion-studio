import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { SecondaryAction, StickmanAction } from '../../types/storyboard';

interface Point {
  x: number;
  y: number;
}

function limbEnd(origin: Point, angleDeg: number, length: number): Point {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: origin.x + Math.sin(rad) * length,
    y: origin.y + Math.cos(rad) * length,
  };
}

interface StickmanProps {
  action: StickmanAction | SecondaryAction;
  durationInFrames: number;
  baseX: number;
  groundY: number;
  facing?: 1 | -1;
  scale?: number;
  strokeColor?: string;
  opacity?: number;
  prop?: 'none' | 'flashlight' | 'crowbar';
}

export const StickmanRig: React.FC<StickmanProps> = ({
  action,
  durationInFrames,
  baseX,
  groundY,
  facing = 1,
  scale = 1,
  strokeColor = '#0A0A0A',
  opacity = 1,
  prop = 'none',
}) => {
  const frame = useCurrentFrame();

  // Segment lengths (in SVG units)
  const thighLen = 78;
  const shinLen = 76;
  const torsoLen = 112;
  const upperArmLen = 62;
  const lowerArmLen = 58;
  const headRadius = 30;

  // Default neutral stance angles (0 deg = straight down)
  let hipX = baseX;
  let hipY = groundY - (thighLen + shinLen);
  let torsoLean = 4; // slight forward lean
  let lHipAngle = 10;
  let lKneeFlex = 8;
  let rHipAngle = -10;
  let rKneeFlex = 8;
  let lShoulderAngle = 16;
  let lElbowFlex = 18;
  let rShoulderAngle = -16;
  let rElbowFlex = 18;

  if (action === 'walk' || action === 'lurk') {
    const speed = action === 'lurk' ? 0.14 : 0.22;
    const phase = frame * speed;
    const stride = action === 'lurk' ? 24 : 34;
    const bob = Math.abs(Math.sin(phase)) * -9;
    const travel = interpolate(frame, [0, durationInFrames], [-85, 85]);

    hipX = baseX + travel * facing;
    hipY = groundY - (thighLen + shinLen - 6) + bob;
    torsoLean = action === 'lurk' ? 14 : 8;

    lHipAngle = Math.sin(phase) * stride;
    rHipAngle = Math.sin(phase + Math.PI) * stride;
    lKneeFlex = Math.max(4, Math.cos(phase) * 34);
    rKneeFlex = Math.max(4, Math.cos(phase + Math.PI) * 34);

    lShoulderAngle = Math.sin(phase + Math.PI) * 26;
    rShoulderAngle = Math.sin(phase) * 26;
    lElbowFlex = 24;
    rElbowFlex = 24;
  } else if (action === 'run' || action === 'chase') {
    const phase = frame * 0.44;
    const bob = Math.abs(Math.sin(phase)) * -18;
    const travel = interpolate(frame, [0, durationInFrames], [-140, 140]);

    hipX = baseX + travel * facing;
    hipY = groundY - (thighLen + shinLen - 16) + bob;
    torsoLean = 24;

    lHipAngle = Math.sin(phase) * 52;
    rHipAngle = Math.sin(phase + Math.PI) * 52;
    lKneeFlex = Math.max(10, 48 + Math.cos(phase) * 38);
    rKneeFlex = Math.max(10, 48 + Math.cos(phase + Math.PI) * 38);

    lShoulderAngle = Math.sin(phase + Math.PI) * 56;
    rShoulderAngle = Math.sin(phase) * 56;
    lElbowFlex = 72;
    rElbowFlex = 72;
  } else if (action === 'crouch') {
    const breath = Math.sin(frame * 0.15) * 4;
    const peek = Math.sin(frame * 0.08) * 6;
    hipY = groundY - 88 + breath;
    torsoLean = 32 + peek * 0.4;

    lHipAngle = 58;
    lKneeFlex = 98;
    rHipAngle = 36;
    rKneeFlex = 88;

    lShoulderAngle = 32;
    lElbowFlex = 58;
    rShoulderAngle = 46;
    rElbowFlex = 74;
  } else if (action === 'jump') {
    // Periodic jump cycle
    const t = (frame % 48) / 48;
    const arc = Math.sin(t * Math.PI);
    const jumpHeight = arc > 0 ? arc * 110 : 0;
    hipY = groundY - (thighLen + shinLen - 10) - jumpHeight;
    torsoLean = 14;

    lHipAngle = 34 * arc + 10;
    lKneeFlex = 64 * arc + 12;
    rHipAngle = -18 * arc - 8;
    rKneeFlex = 48 * arc + 12;

    lShoulderAngle = -110 * arc - 20;
    rShoulderAngle = 95 * arc + 20;
    lElbowFlex = 35;
    rElbowFlex = 35;
  } else if (action === 'gesture') {
    const reach = Math.sin(frame * 0.16) * 14;
    const breath = Math.sin(frame * 0.12) * 3;
    hipY = groundY - (thighLen + shinLen) + breath;
    torsoLean = 10;

    lHipAngle = 12;
    lKneeFlex = 10;
    rHipAngle = -12;
    rKneeFlex = 10;

    lShoulderAngle = 18;
    lElbowFlex = 28;
    rShoulderAngle = 72 + reach;
    rElbowFlex = 54 - reach * 0.5;
  } else if (action === 'panic') {
    const tremble = Math.sin(frame * 0.85) * 4;
    const stepBack = interpolate(frame, [0, durationInFrames], [20, -45]);
    hipX = baseX + stepBack * facing + tremble * 0.6;
    hipY = groundY - (thighLen + shinLen - 12) + Math.abs(tremble);
    torsoLean = -10;

    lHipAngle = 20 + tremble;
    lKneeFlex = 28;
    rHipAngle = -22 - tremble;
    rKneeFlex = 24;

    lShoulderAngle = 115 + tremble * 2;
    lElbowFlex = 88;
    rShoulderAngle = 125 - tremble * 2;
    rElbowFlex = 82;
  } else if (action === 'confront') {
    const breath = Math.sin(frame * 0.14) * 3;
    const step = interpolate(frame, [0, durationInFrames], [-25, 25]);
    hipX = baseX + step * facing;
    hipY = groundY - (thighLen + shinLen - 10) + breath;
    torsoLean = 12;

    lHipAngle = 22;
    lKneeFlex = 24;
    rHipAngle = -20;
    rKneeFlex = 20;

    lShoulderAngle = 24;
    lElbowFlex = 36;
    rShoulderAngle = 68 + Math.sin(frame * 0.1) * 6;
    rElbowFlex = 42;
  } else if (action === 'collapse') {
    const drop = interpolate(frame, [0, Math.min(35, durationInFrames)], [0, 1], {
      extrapolateRight: 'clamp',
    });
    hipY = groundY - (thighLen + shinLen) + drop * 115;
    torsoLean = 10 + drop * 65;
    lHipAngle = 20 + drop * 55;
    lKneeFlex = 15 + drop * 85;
    rHipAngle = -10 + drop * 45;
    rKneeFlex = 15 + drop * 75;
    lShoulderAngle = 20 + drop * 70;
    rShoulderAngle = -20 + drop * 85;
  }

  // Compute FK coordinates
  const hip: Point = { x: hipX, y: hipY };
  const shoulder: Point = {
    x: hip.x + Math.sin((torsoLean * facing * Math.PI) / 180) * torsoLen,
    y: hip.y - Math.cos((torsoLean * facing * Math.PI) / 180) * torsoLen,
  };
  const headCenter: Point = {
    x: shoulder.x + Math.sin((torsoLean * facing * Math.PI) / 180) * (headRadius + 14),
    y: shoulder.y - Math.cos((torsoLean * facing * Math.PI) / 180) * (headRadius + 14),
  };

  // Legs
  const lKnee = limbEnd(hip, lHipAngle * facing, thighLen);
  const lFoot = limbEnd(lKnee, (lHipAngle - lKneeFlex) * facing, shinLen);
  const rKnee = limbEnd(hip, rHipAngle * facing, thighLen);
  const rFoot = limbEnd(rKnee, (rHipAngle - rKneeFlex) * facing, shinLen);

  // Arms
  const lElbow = limbEnd(shoulder, lShoulderAngle * facing, upperArmLen);
  const lHand = limbEnd(lElbow, (lShoulderAngle + lElbowFlex) * facing, lowerArmLen);
  const rElbow = limbEnd(shoulder, rShoulderAngle * facing, upperArmLen);
  const rHand = limbEnd(rElbow, (rShoulderAngle + rElbowFlex) * facing, lowerArmLen);

  const strokeWidth = 11;

  return (
    <g
      opacity={opacity}
      transform={`translate(${baseX * (1 - scale)}, ${groundY * (1 - scale)}) scale(${scale})`}
      stroke={strokeColor}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      {/* Ground contact shadow */}
      <ellipse
        cx={hip.x}
        cy={groundY + 4}
        rx={42}
        ry={7}
        fill="rgba(0,0,0,0.18)"
        stroke="none"
      />

      {/* Back Leg (Left) */}
      <line x1={hip.x} y1={hip.y} x2={lKnee.x} y2={lKnee.y} />
      <line x1={lKnee.x} y1={lKnee.y} x2={lFoot.x} y2={lFoot.y} />

      {/* Back Arm (Left) */}
      <line x1={shoulder.x} y1={shoulder.y} x2={lElbow.x} y2={lElbow.y} />
      <line x1={lElbow.x} y1={lElbow.y} x2={lHand.x} y2={lHand.y} />

      {/* Torso */}
      <line x1={hip.x} y1={hip.y} x2={shoulder.x} y2={shoulder.y} />

      {/* Front Leg (Right) */}
      <line x1={hip.x} y1={hip.y} x2={rKnee.x} y2={rKnee.y} />
      <line x1={rKnee.x} y1={rKnee.y} x2={rFoot.x} y2={rFoot.y} />

      {/* Head */}
      <circle cx={headCenter.x} cy={headCenter.y} r={headRadius} fill={strokeColor} stroke="none" />

      {/* Front Arm (Right) */}
      <line x1={shoulder.x} y1={shoulder.y} x2={rElbow.x} y2={rElbow.y} />
      <line x1={rElbow.x} y1={rElbow.y} x2={rHand.x} y2={rHand.y} />

      {/* Optional hand prop */}
      {prop === 'crowbar' && (
        <path
          d={`M ${rHand.x} ${rHand.y} L ${rHand.x + 48 * facing} ${rHand.y - 36} Q ${rHand.x + 60 * facing} ${rHand.y - 46} ${rHand.x + 48 * facing} ${rHand.y - 58}`}
          strokeWidth={7}
        />
      )}
      {prop === 'flashlight' && (
        <g>
          <line
            x1={rHand.x}
            y1={rHand.y}
            x2={rHand.x + 28 * facing}
            y2={rHand.y - 8}
            strokeWidth={9}
          />
          <polygon
            points={`${rHand.x + 28 * facing},${rHand.y - 12} ${rHand.x + 380 * facing},${rHand.y - 130} ${rHand.x + 380 * facing},${rHand.y + 90}`}
            fill="rgba(254, 249, 195, 0.28)"
            stroke="none"
          />
        </g>
      )}
    </g>
  );
};
