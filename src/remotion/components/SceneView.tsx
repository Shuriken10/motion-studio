import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import type { Storyboard, SyncedScene } from '../../types/storyboard.js';
import { AnimatedBackground } from './AnimatedBackground.js';
import { CharacterRig } from './CharacterRig.js';
import { KineticTypography } from './KineticTypography.js';

interface SceneViewProps {
  scene: SyncedScene;
  characterPalette: Storyboard['characterPalette'];
}

export const SceneView: React.FC<SceneViewProps> = ({ scene, characterPalette }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = scene;

  // Smooth entry/exit transitions
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(
    frame,
    [Math.max(12, durationInFrames - 12), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp' }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  
  const slideOffset =
    scene.transition === 'slide-up'
      ? interpolate(frame, [0, 14], [90, 0], { extrapolateRight: 'clamp' })
      : 0;

  const transitionScale =
    scene.transition === 'zoom-cut'
      ? interpolate(frame, [0, 8, 16], [1.18, 0.96, 1], {
          extrapolateRight: 'clamp',
        })
      : 1;


  // Camera movement & zoom
  let camScale = 1;
  let camX = 0;
  let camY = 0;

  switch (scene.cameraMotion) {
    case 'zoom-in':
      camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.09]);
      break;
    case 'zoom-out':
      camScale = interpolate(frame, [0, durationInFrames], [1.09, 1.0]);
      break;
    case 'pan-left':
      camScale = 1.06;
      camX = interpolate(frame, [0, durationInFrames], [28, -28]);
      break;
    case 'pan-right':
      camScale = 1.06;
      camX = interpolate(frame, [0, durationInFrames], [-28, 28]);
      break;
    case 'drift':
      camScale = 1.04;
      camY = interpolate(frame, [0, durationInFrames], [18, -18]);
      break;
  }

  return (
    <AbsoluteFill style={{   opacity,   transform: `translateY(${slideOffset}px) scale(${transitionScale})`, }}>
      <AbsoluteFill
        style={{
          transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
        }}
      >
        <AnimatedBackground
          theme={scene.theme}
          accentShape={scene.accentShape}
          durationInFrames={durationInFrames}
        />

        {/* Center stage character */}
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingBottom: 140,
          }}
        >
          <CharacterRig
            palette={characterPalette}
            mood={scene.characterMood}
            action={scene.characterAction}
          />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Foreground typography stays crisp and readable */}
      <KineticTypography
        headline={scene.headline}
        narration={scene.narration}
        durationInFrames={durationInFrames}
        accentColor={characterPalette.accent}
      />
    </AbsoluteFill>
  );
};
