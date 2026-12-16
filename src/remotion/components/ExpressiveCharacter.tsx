import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { CharacterExpression, CharacterPose } from '../../types/storyboard';

interface ExpressiveCharacterProps {
  variant?: 'elder' | 'young';
  expression: CharacterExpression;
  pose: CharacterPose;
  scale?: number;
  x?: number;
  y?: number;
}

export const ExpressiveCharacter: React.FC<ExpressiveCharacterProps> = ({
  variant = 'young',
  expression,
  pose,
  scale = 1,
  x = 0,
  y = 0,
}) => {
  const frame = useCurrentFrame();

  const isElder = variant === 'elder';
  const skin = isElder
    ? '#D29B72'
    : expression === 'shocked' || expression === 'scared'
      ? '#BAC3D1'
      : '#DEC2AA';
  const hair = isElder ? '#E5E7EB' : '#18181B';
  const shirt = isElder ? '#4B553A' : '#1E293B';
  const pants = '#18181B';
  const outline = '#090707';

  // Subtle breathing & blink
  const breathe = Math.sin(frame * 0.12) * 2.5;
  const blinkCycle = frame % 75;
  const isBlinking = expression !== 'shocked' && expression !== 'scared' && blinkCycle >= 71;

  // Speaking mouth animation
  const talkOpen =
    expression === 'speaking' || expression === 'warning'
      ? Math.abs(Math.sin(frame * 0.45)) * 11 + 3
      : expression === 'shocked'
        ? 18
        : expression === 'scared'
          ? 12
          : 2;

  const gestureLift =
    pose === 'warn-hand' ? Math.sin(frame * 0.16) * 8 : 0;

  const eyeRadius = expression === 'shocked' || expression === 'scared' ? 17 : 13;
  const pupilRadius = expression === 'shocked' ? 4.5 : 6;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${scale})`}>
      {/* Legs */}
      <rect x="-42" y="235" width="34" height="175" rx="14" fill={pants} stroke={outline} strokeWidth="6" />
      <rect x="8" y="235" width="34" height="175" rx="14" fill={pants} stroke={outline} strokeWidth="6" />

      {/* Torso / Shirt */}
      <rect x="-66" y="46" width="132" height="198" rx="44" fill={shirt} stroke={outline} strokeWidth="7" />
      {/* Subtle warm-to-dark side shading */}
      <path d="M 18 48 L 32 48 C 54 48 66 64 66 90 L 66 200 C 66 226 54 242 32 242 L 18 242 Z" fill="rgba(0,0,0,0.22)" />

      {/* Scarf/gamcha on elder or cream V-collar on young */}
      {isElder ? (
        <g>
          <path
            d="M -28 48 L -14 148 L 14 148 L 28 48 Z"
            fill="#F5F5F4"
            stroke={outline}
            strokeWidth="5"
          />
          <line x1="-13" y1="138" x2="13" y2="138" stroke="#DC2626" strokeWidth="5" />
        </g>
      ) : (
        <path d="M -24 48 L 0 82 L 24 48" fill="#F5F5F4" stroke={outline} strokeWidth="6" />
      )}

      {/* Left Arm */}
      <path
        d="M -62 72 Q -94 145 -82 212"
        fill="none"
        stroke={shirt}
        strokeWidth="30"
        strokeLinecap="round"
      />
      <path
        d="M -62 72 Q -94 145 -82 212"
        fill="none"
        stroke={outline}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="-82" cy="216" r="16" fill={skin} stroke={outline} strokeWidth="5" />

      {/* Right Arm (Pose-driven) */}
      {pose === 'warn-hand' ? (
        <g transform={`translate(0, ${gestureLift})`}>
          <path
            d="M 62 74 Q 108 118 118 40"
            fill="none"
            stroke={shirt}
            strokeWidth="30"
            strokeLinecap="round"
          />
          <path
            d="M 62 74 Q 108 118 118 40"
            fill="none"
            stroke={outline}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="118" cy="34" r="17" fill={skin} stroke={outline} strokeWidth="5" />
        </g>
      ) : pose === 'hold-glass' ? (
        <g>
          <path
            d="M 62 76 Q 112 135 128 84"
            fill="none"
            stroke={shirt}
            strokeWidth="28"
            strokeLinecap="round"
          />
          <path
            d="M 62 76 Q 112 135 128 84"
            fill="none"
            stroke={outline}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Steel glass of water */}
          <polygon
            points="116,42 146,42 142,88 120,88"
            fill="#CBD5E1"
            stroke={outline}
            strokeWidth="5"
          />
          <line x1="118" y1="54" x2="144" y2="54" stroke="#38BDF8" strokeWidth="5" />
          <circle cx="128" cy="82" r="15" fill={skin} stroke={outline} strokeWidth="5" />
        </g>
      ) : (
        <g>
          <path
            d="M 62 72 Q 94 145 82 212"
            fill="none"
            stroke={shirt}
            strokeWidth="30"
            strokeLinecap="round"
          />
          <path
            d="M 62 72 Q 94 145 82 212"
            fill="none"
            stroke={outline}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="82" cy="216" r="16" fill={skin} stroke={outline} strokeWidth="5" />
        </g>
      )}

      {/* Neck */}
      <rect x="-18" y="18" width="36" height="34" fill={skin} stroke={outline} strokeWidth="6" />

      {/* Ears */}
      <circle cx="-62" cy="-34" r="16" fill={skin} stroke={outline} strokeWidth="6" />
      <circle cx="62" cy="-34" r="16" fill={skin} stroke={outline} strokeWidth="6" />

      {/* Head */}
      <rect x="-60" y="-110" width="120" height="134" rx="54" fill={skin} stroke={outline} strokeWidth="7" />

      {/* Hair */}
      {isElder ? (
        <path
          d="M -62 -52 C -66 -112, 66 -112, 62 -52 C 42 -82, -42 -82, -62 -52 Z"
          fill={hair}
          stroke={outline}
          strokeWidth="6"
        />
      ) : (
        <path
          d="M -62 -56 C -62 -124, 64 -124, 62 -56 C 40 -76, -40 -76, -62 -56 Z"
          fill={hair}
          stroke={outline}
          strokeWidth="6"
        />
      )}

      {/* Under-eye dark bags for horror narrator look */}
      {!isElder && (
        <g stroke="#475569" strokeWidth="4" fill="none" opacity="0.75">
          <path d="M -40 -26 Q -25 -19 -10 -26" />
          <path d="M 10 -26 Q 25 -19 40 -26" />
        </g>
      )}

      {/* Eyes */}
      {isBlinking ? (
        <g stroke={outline} strokeWidth="5" strokeLinecap="round">
          <line x1="-38" y1="-44" x2="-12" y2="-44" />
          <line x1="12" y1="-44" x2="38" y2="-44" />
        </g>
      ) : (
        <g>
          <circle cx="-25" cy="-44" r={eyeRadius} fill="#FFFFFF" stroke={outline} strokeWidth="5" />
          <circle cx="25" cy="-44" r={eyeRadius} fill="#FFFFFF" stroke={outline} strokeWidth="5" />
          {expression === 'shocked' && (
            <g stroke="#DC2626" strokeWidth="2" opacity="0.7">
              <line x1="-39" y1="-48" x2="-31" y2="-45" />
              <line x1="39" y1="-48" x2="31" y2="-45" />
            </g>
          )}
          <circle cx="-24" cy="-44" r={pupilRadius} fill={outline} />
          <circle cx="26" cy="-44" r={pupilRadius} fill={outline} />
        </g>
      )}

      {/* Elder round glasses */}
      {isElder && (
        <g stroke="#1E293B" strokeWidth="4" fill="none">
          <circle cx="-25" cy="-44" r="19" />
          <circle cx="25" cy="-44" r="19" />
          <line x1="-6" y1="-44" x2="6" y2="-44" />
        </g>
      )}

      {/* Eyebrows */}
      <g stroke={isElder ? hair : outline} strokeWidth="7" strokeLinecap="round">
        {expression === 'scared' || expression === 'shocked' ? (
          <>
            <line x1="-42" y1="-66" x2="-12" y2="-74" />
            <line x1="12" y1="-74" x2="42" y2="-66" />
          </>
        ) : expression === 'warning' ? (
          <>
            <line x1="-42" y1="-72" x2="-12" y2="-64" />
            <line x1="12" y1="-64" x2="42" y2="-72" />
          </>
        ) : (
          <>
            <line x1="-40" y1="-68" x2="-14" y2="-68" />
            <line x1="14" y1="-68" x2="40" y2="-68" />
          </>
        )}
      </g>

      {/* Nose */}
      <path d="M 0 -42 L -6 -20 L 6 -20" fill="none" stroke={outline} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Elder Moustache */}
      {isElder && (
        <path
          d="M -30 -8 Q 0 -22 30 -8 Q 16 4 0 -4 Q -16 4 -30 -8 Z"
          fill={hair}
          stroke={outline}
          strokeWidth="4"
        />
      )}

      {/* Mouth */}
      {talkOpen > 5 ? (
        <ellipse
          cx="0"
          cy="4"
          rx="14"
          ry={talkOpen * 0.55}
          fill="#2B0B0B"
          stroke={outline}
          strokeWidth="4.5"
        />
      ) : (
        <line x1="-14" y1="2" x2="14" y2="2" stroke={outline} strokeWidth="5" strokeLinecap="round" />
      )}
    </g>
  );
};
