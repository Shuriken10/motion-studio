import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import type { SyncedScene } from '../../types/storyboard';
import { KineticTypography } from './KineticTypography';
import { SceneBackground } from './SceneBackground';
import { StickmanRig } from './StickmanRig';

interface SceneViewProps {
  scene: SyncedScene;
}

export const SceneView: React.FC<SceneViewProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = scene;
  const groundY = 1260;

  // Smooth entry/exit transitions
  const fadeIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(
    frame,
    [Math.max(10, durationInFrames - 10), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp' }
  );
  const opacity = Math.min(fadeIn, fadeOut);

  const slideOffset =
    scene.transition === 'slide-up'
      ? interpolate(frame, [0, 12], [70, 0], { extrapolateRight: 'clamp' })
      : 0;

  // Camera movement, zoom, or suspense shake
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
      camScale = 1.05;
      camX = interpolate(frame, [0, durationInFrames], [26, -26]);
      break;
    case 'pan-right':
      camScale = 1.05;
      camX = interpolate(frame, [0, durationInFrames], [-26, 26]);
      break;
    case 'shake':
      camScale = 1.04;
      camX = Math.sin(frame * 1.1) * 6;
      camY = Math.cos(frame * 1.4) * 5;
      break;
  }

  const lowerNarration = scene.narration.toLowerCase();
  const mainProp = /crowbar/.test(lowerNarration)
    ? 'crowbar'
    : /flashlight|beam|corridor/.test(lowerNarration)
      ? 'flashlight'
      : 'none';

  const mainX = scene.hasSecondCharacter ? 410 : 520;
  const secondX = scene.secondCharacterAction === 'chase' ? 230 : 750;
  const secondFacing = scene.secondCharacterAction === 'chase' ? 1 : -1;

  return (
    <AbsoluteFill style={{ opacity, transform: `translateY(${slideOffset}px)` }}>
      <AbsoluteFill
        style={{
          transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          <SceneBackground
            tone={scene.backgroundTone}
            setting={scene.setting}
            weather={scene.weather}
            durationInFrames={durationInFrames}
            groundY={groundY}
          />

          {/* Secondary figure (pursuer, lurker, or doorway silhouette) */}
          {scene.hasSecondCharacter && scene.secondCharacterAction !== 'none' && (
            <StickmanRig
              action={scene.secondCharacterAction}
              durationInFrames={durationInFrames}
              baseX={secondX}
              groundY={groundY}
              facing={secondFacing}
              scale={0.96}
              strokeColor="#0A0A0A"
              opacity={scene.secondCharacterAction === 'lurk' ? 0.72 : 1}
              prop={scene.secondCharacterAction === 'confront' ? 'crowbar' : 'none'}
            />
          )}

          {/* Primary articulated black stickman */}
          <StickmanRig
            action={scene.characterAction}
            durationInFrames={durationInFrames}
            baseX={mainX}
            groundY={groundY}
            facing={1}
            scale={1}
            strokeColor="#0A0A0A"
            prop={mainProp}
          />
        </svg>
      </AbsoluteFill>

      <KineticTypography
        narration={scene.narration}
        durationInFrames={durationInFrames}
      />
    </AbsoluteFill>
  );
};
