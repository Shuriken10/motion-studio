import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { BackgroundTone, SceneSetting, WeatherEffect } from '../../types/storyboard';

interface SceneBackgroundProps {
  tone: BackgroundTone;
  setting: SceneSetting;
  weather: WeatherEffect;
  durationInFrames: number;
  groundY: number;
}

export const SceneBackground: React.FC<SceneBackgroundProps> = ({
  tone,
  setting,
  weather,
  durationInFrames,
  groundY,
}) => {
  const frame = useCurrentFrame();

  const bgColor =
    tone === 'light' ? '#FFFFFF' : tone === 'offwhite' ? '#F3F2EC' : '#1E222B';
  const lineColor = tone === 'dark' ? '#64748B' : '#1E293B';
  const propFill = tone === 'dark' ? '#2A303D' : '#E2E8F0';

  const flickerOpacity =
    weather === 'flicker' ? (Math.sin(frame * 1.3) > 0.78 ? 0.32 : 0.92) : 1;

  const fogShift = interpolate(frame, [0, durationInFrames], [-80, 80]);

  return (
    <g>
      {/* Clean high-contrast backdrop */}
      <rect x="0" y="0" width="1080" height="1920" fill={bgColor} />

      {/* On dark scenes, add a soft overhead/doorway light pool so pure black stickmen stay razor-sharp */}
      {tone === 'dark' && (
        <radialGradient id="sceneSpotlight" cx="50%" cy="56%" r="48%">
          <stop offset="0%" stopColor="#D8DEE9" stopOpacity={0.92 * flickerOpacity} />
          <stop offset="68%" stopColor="#475569" stopOpacity={0.38 * flickerOpacity} />
          <stop offset="100%" stopColor="#1E222B" stopOpacity="0" />
        </radialGradient>
      )}
      {tone === 'dark' && (
        <rect x="0" y="0" width="1080" height="1920" fill="url(#sceneSpotlight)" />
      )}

      {/* Scene-specific drawn architecture & props */}
      {setting === 'bunker-door' && (
        <g stroke={lineColor} strokeWidth="6" fill="none">
          {/* Reinforced wall & heavy steel door */}
          <rect x="650" y={groundY - 460} width="260" height="460" fill={propFill} />
          <rect x="676" y={groundY - 434} width="208" height="434" />
          {/* Door latch & rivets */}
          <circle cx="705" cy={groundY - 210} r="14" fill={lineColor} />
          <line
            x1="705"
            y1={groundY - 210}
            x2="750"
            y2={groundY - 210 - Math.sin(frame * 0.15) * 18}
            strokeWidth="8"
          />
          {/* Wall keypad */}
          <rect x="570" y={groundY - 250} width="46" height="68" rx="6" fill={propFill} />
          {/* Overturned steel table */}
          <rect x="170" y={groundY - 110} width="170" height="110" fill={propFill} />
        </g>
      )}

      {setting === 'corridor' && (
        <g stroke={lineColor} strokeWidth="5" fill="none">
          {/* Perspective hallway */}
          <line x1="0" y1="280" x2="260" y2="560" />
          <line x1="1080" y1="280" x2="820" y2="560" />
          <rect x="260" y="560" width="560" height={groundY - 560} />
          {/* Ceiling lamp */}
          <line x1="540" y1="280" x2="540" y2="410" />
          <polygon points="490,410 590,410 610,445 470,445" fill={propFill} />
        </g>
      )}

      {setting === 'alley' && (
        <g stroke={lineColor} strokeWidth="5" fill="none">
          <rect x="80" y="340" width="220" height={groundY - 340} fill={propFill} />
          <rect x="780" y="260" width="240" height={groundY - 260} fill={propFill} />
          {/* Crate obstacle */}
          <rect x="240" y={groundY - 120} width="120" height="120" fill={propFill} />
          <line x1="240" y1={groundY - 120} x2="360" y2={groundY} />
        </g>
      )}

      {setting === 'street-rain' && (
        <g stroke={lineColor} strokeWidth="5" fill="none">
          {/* Streetlamp */}
          <line x1="860" y1={groundY} x2="860" y2={groundY - 540} strokeWidth="8" />
          <path d={`M 860 ${groundY - 540} Q 860 ${groundY - 590} 780 ${groundY - 590}`} />
          <ellipse cx="770" cy={groundY - 585} rx="22" ry="10" fill={propFill} />
          {/* Curb & distant building */}
          <rect x="80" y={groundY - 320} width="190" height="320" fill={propFill} />
        </g>
      )}

      {setting === 'forest-fog' && (
        <g stroke={lineColor} strokeWidth="6" fill="none">
          {[140, 310, 770, 930].map((tx, idx) => (
            <g key={tx}>
              <line x1={tx} y1={groundY} x2={tx} y2={groundY - 480 - (idx % 2) * 90} strokeWidth="14" />
              <line x1={tx} y1={groundY - 320} x2={tx - 65} y2={groundY - 390} />
              <line x1={tx} y1={groundY - 380} x2={tx + 60} y2={groundY - 450} />
            </g>
          ))}
        </g>
      )}

      {setting === 'car-escape' && (
        <g stroke={lineColor} strokeWidth="6" fill="none">
          {/* Simple drawn car silhouette */}
          <path
            d={`M 620 ${groundY - 40} L 640 ${groundY - 130} L 720 ${groundY - 190} L 890 ${groundY - 190} L 960 ${groundY - 125} L 1010 ${groundY - 115} L 1010 ${groundY - 40} Z`}
            fill={propFill}
          />
          <circle cx="710" cy={groundY - 36} r="36" fill={bgColor} strokeWidth="10" />
          <circle cx="920" cy={groundY - 36} r="36" fill={bgColor} strokeWidth="10" />
        </g>
      )}

      {/* Ground line + perspective ticks */}
      <line x1="0" y1={groundY} x2="1080" y2={groundY} stroke={lineColor} strokeWidth="7" />
      {[120, 340, 560, 780, 960].map((gx) => (
        <line
          key={gx}
          x1={gx}
          y1={groundY + 12}
          x2={gx - 28}
          y2={groundY + 42}
          stroke={lineColor}
          strokeWidth="4"
          opacity="0.45"
        />
      ))}

      {/* Weather overlays */}
      {weather === 'rain' && (
        <g stroke={lineColor} strokeWidth="3" opacity="0.42">
          {Array.from({ length: 24 }).map((_, i) => {
            const x = ((i * 97 + frame * 11) % 1180) - 50;
            const y = ((i * 173 + frame * 34) % 1600);
            return <line key={i} x1={x} y1={y} x2={x - 22} y2={y + 68} />;
          })}
        </g>
      )}

      {weather === 'fog' && (
        <g opacity="0.32" transform={`translate(${fogShift}, 0)`}>
          <ellipse cx="320" cy={groundY - 70} rx="340" ry="65" fill="#CBD5E1" />
          <ellipse cx="780" cy={groundY - 110} rx="380" ry="75" fill="#CBD5E1" />
        </g>
      )}
    </g>
  );
};
