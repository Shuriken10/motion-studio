import React from 'react';
import { useCurrentFrame } from 'remotion';
import type { Scene } from '../../types/storyboard';
import { ExpressiveCharacter } from './ExpressiveCharacter';

interface AtmosphericRoomProps {
  scene: Scene;
}

const HangingLantern: React.FC<{ x: number; y: number; sway?: number }> = ({
  x,
  y,
  sway = 0,
}) => (
  <g transform={`translate(${x}, 0) rotate(${sway} ${0} 0)`}>
    <line x1="0" y1="0" x2="0" y2={y} stroke="#27272A" strokeWidth="6" />
    <ellipse cx="0" cy={y + 24} rx="24" ry="30" fill="#FEF08A" stroke="#18181B" strokeWidth="5" />
    <rect x="-18" y={y - 6} width="36" height="14" rx="4" fill="#3F3F46" />
    <circle cx="0" cy={y + 24} r="130" fill="url(#warmLanternGlow)" />
  </g>
);

export const AtmosphericRoom: React.FC<AtmosphericRoomProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.08) * 3.5;
  const flicker = 0.92 + Math.sin(frame * 0.7) * 0.08;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <radialGradient id="warmRoomGlow" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#92400E" stopOpacity={0.55 * flicker} />
          <stop offset="55%" stopColor="#29150B" stopOpacity={0.4 * flicker} />
          <stop offset="100%" stopColor="#070505" stopOpacity="1" />
        </radialGradient>
        <radialGradient id="warmLanternGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#EA580C" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#070505" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Base pitch-dark horror backdrop */}
      <rect x="0" y="0" width="1080" height="1920" fill="#070505" />
      {scene.shotType !== 'lantern-dark' && scene.shotType !== 'window-slit-pov' && (
        <rect x="0" y="0" width="1080" height="1920" fill="url(#warmRoomGlow)" />
      )}

      {/* SHOT 1: Character Solo */}
      {scene.shotType === 'character-solo' && (
        <g>
          <HangingLantern x={240} y={760} sway={sway * 0.6} />
          <ExpressiveCharacter
            variant="elder"
            expression={scene.expression}
            pose={scene.pose}
            scale={1.85}
            x={560}
            y={960}
          />
        </g>
      )}

      {/* SHOT 2: Two-Shot */}
      {scene.shotType === 'two-shot' && (
        <g>
          <HangingLantern x={200} y={820} sway={sway * 0.4} />
          <ExpressiveCharacter
            variant="elder"
            expression="warning"
            pose="stand"
            scale={1.55}
            x={390}
            y={1010}
          />
          <ExpressiveCharacter
            variant="young"
            expression={scene.expression}
            pose={scene.pose}
            scale={1.55}
            x={690}
            y={1010}
          />
        </g>
      )}

      {/* SHOT 3: Close-up Door / Window Prop */}
      {scene.shotType === 'closeup-prop' && (
        <g>
          <rect x="190" y="290" width="700" height="1280" rx="16" fill="#451A03" stroke="#090707" strokeWidth="14" />
          <rect x="240" y="340" width="280" height="540" fill="#5C260B" stroke="#1C0D04" strokeWidth="10" />
          <rect x="560" y="340" width="280" height="540" fill="#5C260B" stroke="#1C0D04" strokeWidth="10" />
          <rect x="240" y="930" width="280" height="580" fill="#5C260B" stroke="#1C0D04" strokeWidth="10" />
          <rect x="560" y="930" width="280" height="580" fill="#5C260B" stroke="#1C0D04" strokeWidth="10" />
          {/* Heavy iron bolt rattling slightly */}
          <rect
            x="450"
            y={875 + Math.sin(frame * 0.9) * 2}
            width="180"
            height="34"
            rx="10"
            fill="#71717A"
            stroke="#090707"
            strokeWidth="8"
          />
        </g>
      )}

      {/* SHOT 4: Swaying Lantern in Pitch Darkness */}
      {scene.shotType === 'lantern-dark' && (
        <g>
          <HangingLantern x={540} y={640} sway={sway * 1.4} />
        </g>
      )}

      {/* SHOT 5: Exterior Night House Silhouette + Crescent Moon & Shadow Watcher */}
      {scene.shotType === 'exterior-house' && (
        <g>
          <rect x="0" y="0" width="1080" height="1320" fill="#070B19" />
          {/* Starry night sky */}
          <g fill="#E2E8F0" opacity="0.55">
            {[
              [140, 220],
              [310, 180],
              [480, 290],
              [660, 160],
              [920, 260],
              [210, 420],
              [760, 460],
            ].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r={3 + (i % 2)} />
            ))}
          </g>
          {/* Crescent moon */}
          <circle cx="840" cy="310" r="56" fill="#FEF3C7" opacity="0.82" />
          <circle cx="862" cy="298" r="50" fill="#070B19" />
          {/* Roof & Cabin */}
          <polygon points="180,880 540,580 900,880" fill="#3F2110" stroke="#090707" strokeWidth="10" />
          <rect x="240" y="880" width="600" height="440" fill="#29150B" stroke="#090707" strokeWidth="10" />
          {/* Glowing eerie window */}
          <rect x="330" y="960" width="140" height="140" fill="#F59E0B" opacity={0.85 * flicker} stroke="#090707" strokeWidth="8" />
          <line x1="400" y1="960" x2="400" y2="1100" stroke="#090707" strokeWidth="8" />
          <line x1="330" y1="1030" x2="470" y2="1030" stroke="#090707" strokeWidth="8" />
          {/* Door */}
          <rect x="590" y="980" width="130" height="340" fill="#180D07" stroke="#090707" strokeWidth="8" />
          {/* Distant dark silhouetted figure */}
          <circle cx="145" cy="1175" r="24" fill="#050507" />
          <rect x="125" y="1200" width="40" height="120" rx="14" fill="#050507" />
          {/* Ground */}
          <rect x="0" y="1320" width="1080" height="600" fill="#050404" />
        </g>
      )}

      {/* SHOT 6: Table Scene with Glass / Candle */}
      {scene.shotType === 'table-scene' && (
        <g>
          <ExpressiveCharacter
            variant="young"
            expression={scene.expression}
            pose="hold-glass"
            scale={1.7}
            x={540}
            y={940}
          />
          {/* Wooden foreground table */}
          <rect x="110" y="1280" width="860" height="640" rx="16" fill="#451A03" stroke="#090707" strokeWidth="12" />
          {/* Small warm candle on left */}
          <rect x="230" y="1200" width="38" height="80" fill="#FEF3C7" stroke="#090707" strokeWidth="5" />
          <ellipse cx="249" cy="1182" rx="14" ry="22" fill="#FBBF24" />
          <circle cx="249" cy="1182" r="140" fill="url(#warmLanternGlow)" />
        </g>
      )}

      {/* SHOT 7: Vertical Window Slit / Crack POV */}
      {scene.shotType === 'window-slit-pov' && (
        <g>
          {/* Left & Right dark wooden shutters */}
          <rect x="0" y="0" width="490" height="1920" fill="#0A0706" />
          <rect x="590" y="0" width="490" height="1920" fill="#0A0706" />
          {/* Glowing eerie crack down the middle */}
          <rect x="490" y="0" width="100" height="1920" fill="#1E293B" opacity="0.55" />
          {/* Shadowy figure + glowing eyes glimpsed in the crack */}
          <circle cx="540" cy="830" r="56" fill="#050507" />
          <circle cx="524" cy="824" r="6" fill="#EF4444" opacity={flicker} />
          <circle cx="556" cy="824" r="6" fill="#EF4444" opacity={flicker} />
          <rect x="496" y="888" width="88" height="280" rx="30" fill="#050507" />
        </g>
      )}

      {/* Floating ambient dust motes */}
      <g fill="#FDE68A" opacity="0.28">
        {[
          [220, 480],
          [780, 620],
          [340, 890],
          [690, 1140],
          [490, 520],
        ].map(([dx, dy], idx) => (
          <circle
            key={idx}
            cx={dx + Math.sin((frame + idx * 20) * 0.05) * 24}
            cy={dy - ((frame * 0.8 + idx * 90) % 240)}
            r={3 + (idx % 3)}
          />
        ))}
      </g>
    </svg>
  );
};
