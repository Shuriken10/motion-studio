import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import type { SyncedScene } from '../../types/storyboard';
import { AtmosphericRoom } from './AtmosphericRoom';
import { KineticTypography } from './KineticTypography';

interface SceneViewProps {
  scene: SyncedScene;
}

export const SceneView: React.FC<SceneViewProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = scene;

  let camScale = 1;
  let camX = 0;
  let camY = 0;

  switch (scene.cameraMotion) {
    case 'push-in':
      camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.08]);
      break;
    case 'pull-out':
      camScale = interpolate(frame, [0, durationInFrames], [1.08, 1.0]);
      break;
    case 'pan-left':
      camScale = 1.04;
      camX = interpolate(frame, [0, durationInFrames], [20, -20]);
      break;
    case 'pan-right':
      camScale = 1.04;
      camX = interpolate(frame, [0, durationInFrames], [-20, 20]);
      break;
    case 'shake':
      camScale = 1.06;
      camX = Math.sin(frame * 1.4) * 7;
      camY = Math.cos(frame * 1.8) * 6;
      break;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#070505' }}>
      <AbsoluteFill
        style={{
          transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
        }}
      >
        <AtmosphericRoom scene={scene} />
      </AbsoluteFill>

      {/* Subtle horror vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 45%, rgba(0, 0, 0, 0.72) 100%)',
          pointerEvents: 'none',
        }}
      />

      <KineticTypography
        narration={scene.narration}
        durationInFrames={durationInFrames}
      />
    </AbsoluteFill>
  );
};
