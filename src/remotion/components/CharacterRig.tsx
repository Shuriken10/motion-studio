import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { CharacterAction, CharacterMood, Storyboard } from '../../types/storyboard.js';

interface CharacterRigProps {
  palette: Storyboard['characterPalette'];
  mood: CharacterMood;
  action: CharacterAction;
}

export const CharacterRig: React.FC<CharacterRigProps> = ({ palette, mood, action }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const breathe = Math.sin(frame / 14) * 5;
  const walkBob = action === 'walk' ? Math.abs(Math.sin(frame / 6)) * -14 : 0;
  const celebrateJump = action === 'celebrate' ? Math.abs(Math.sin(frame / 7)) * -26 : 0;
  const waveAngle =
    action === 'wave'
      ? -35 + Math.sin(frame / 5) * 24
      : action === 'celebrate'
        ? -125 + Math.sin(frame / 6) * 14
        : action === 'think'
          ? -55
          : 12 + Math.sin(frame / 16) * 5;

  const leftArmAngle =
    action === 'celebrate'
      ? 125 - Math.sin(frame / 6) * 14
      : action === 'walk'
        ? Math.sin(frame / 6) * 20
        : -12 - Math.sin(frame / 16) * 5;

  const scale = 0.85 + enter * 0.15;
  const translateY = (1 - enter) * 90 + breathe + walkBob + celebrateJump;

  const mouthPath =
    mood === 'happy' || mood === 'celebrating'
      ? 'M 185 162 Q 200 178 215 162'
      : mood === 'curious'
        ? 'M 192 166 Q 200 162 208 166'
        : 'M 188 164 L 212 164';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `translateY(${translateY}px) scale(${scale})`,
      }}
    >
      <svg width="420" height="540" viewBox="0 0 400 520">
        {/* Ground shadow */}
        <ellipse
          cx="200"
          cy="490"
          rx={95 - Math.abs(celebrateJump) * 0.8}
          ry="18"
          fill="rgba(0,0,0,0.28)"
        />

        {/* Legs */}
        <g stroke={palette.hair} strokeWidth="26" strokeLinecap="round">
          <line
            x1="175"
            y1="360"
            x2={action === 'walk' ? 165 + Math.sin(frame / 6) * 18 : 170}
            y2="465"
          />
          <line
            x1="225"
            y1="360"
            x2={action === 'walk' ? 235 - Math.sin(frame / 6) * 18 : 230}
            y2="465"
          />
        </g>

        {/* Left Arm */}
        <g transform={`rotate(${leftArmAngle} 145 235)`}>
          <line
            x1="145"
            y1="235"
            x2="95"
            y2="320"
            stroke={palette.outfit}
            strokeWidth="26"
            strokeLinecap="round"
          />
          <circle cx="95" cy="325" r="14" fill={palette.skin} />
        </g>

        {/* Torso */}
        <rect x="142" y="210" width="116" height="160" rx="44" fill={palette.outfit} />
        {/* Accent badge / collar */}
        <path d="M 172 212 L 200 245 L 228 212 Z" fill={palette.accent} />

        {/* Right Arm */}
        <g transform={`rotate(${waveAngle} 255 235)`}>
          <line
            x1="255"
            y1="235"
            x2="305"
            y2="320"
            stroke={palette.outfit}
            strokeWidth="26"
            strokeLinecap="round"
          />
          <circle cx="305" cy="325" r="14" fill={palette.skin} />
        </g>

        {/* Head */}
        <circle cx="200" cy="142" r="62" fill={palette.skin} />

        {/* Hair */}
        <path
          d="M 138 135 C 138 78, 262 78, 262 135 C 245 104, 155 104, 138 135 Z"
          fill={palette.hair}
        />

        {/* Eyes */}
        <circle cx="178" cy="138" r="7" fill="#0F172A" />
        <circle cx="222" cy="138" r="7" fill="#0F172A" />

        {/* Eyebrows for expression */}
        {mood === 'determined' || mood === 'focused' ? (
          <g stroke={palette.hair} strokeWidth="4.5" strokeLinecap="round">
            <line x1="166" y1="122" x2="188" y2="126" />
            <line x1="234" y1="122" x2="212" y2="126" />
          </g>
        ) : (
          <g stroke={palette.hair} strokeWidth="4" strokeLinecap="round">
            <line x1="168" y1="122" x2="186" y2="120" />
            <line x1="214" y1="120" x2="232" y2="122" />
          </g>
        )}

        {/* Mouth */}
        <path
          d={mouthPath}
          fill="none"
          stroke="#0F172A"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Thinking / Celebrating prop */}
        {action === 'think' && (
          <g fill={palette.accent} opacity="0.9">
            <circle cx="305" cy="95" r="9" />
            <circle cx="330" cy="70" r="14" />
          </g>
        )}
        {action === 'celebrate' && (
          <g fill={palette.accent}>
            <polygon points="85,90 92,108 110,108 95,118 100,136 85,125 70,136 75,118 60,108 78,108" />
            <polygon points="315,75 322,93 340,93 325,103 330,121 315,110 300,121 305,103 290,93 308,93" />
          </g>
        )}
      </svg>
    </div>
  );
};
