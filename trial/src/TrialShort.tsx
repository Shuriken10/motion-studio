import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CharacterCard, type TrialMood } from './CharacterCard';

const CAPTIONS: Array<{ start: number; end: number; text: string }> = [
  { start: 0, end: 22, text: 'IN 1916' },
  { start: 22, end: 46, text: 'A SOLDIER' },
  { start: 46, end: 72, text: 'PAINTED A' },
  { start: 72, end: 98, text: 'FAKE TREE' },
  { start: 98, end: 122, text: 'THEY LAUGHED' },
  { start: 122, end: 155, text: 'STEEL TOWERS' },
  { start: 155, end: 188, text: 'INSTEAD HE' },
  { start: 188, end: 220, text: 'CRAWLED INSIDE' },
  { start: 220, end: 252, text: 'BY DAWN' },
  { start: 252, end: 288, text: 'FORTY GUNS' },
  { start: 288, end: 324, text: 'SPOTTED' },
  { start: 324, end: 360, text: 'ZERO SHOTS' },
];

const WorldScene: React.FC<{ frame: number }> = ({ frame }) => {
  // Camera swoop (0-120), orbit around hollow tree (120-240), POV peek (240-360)
  let camX = 0;
  let camY = 2.0;
  let camZ = 6.5;

  if (frame < 120) {
    camX = interpolate(frame, [0, 120], [-2.2, 0.3]);
    camY = interpolate(frame, [0, 120], [3.1, 1.55]);
    camZ = interpolate(frame, [0, 120], [7.8, 3.9]);
  } else if (frame < 240) {
    camX = interpolate(frame, [120, 240], [0.3, -1.35]);
    camY = interpolate(frame, [120, 240], [1.55, 1.8]);
    camZ = interpolate(frame, [120, 240], [3.9, 4.4]);
  } else {
    camX = interpolate(frame, [240, 360], [-0.4, 0.4]);
    camY = 2.1;
    camZ = interpolate(frame, [240, 360], [2.4, 1.5]);
  }

  const mood: TrialMood =
    frame < 120 ? 'smug' : frame < 240 ? 'focused' : 'shocked';

  return (
    <>
      <color attach="background" args={['#243554']} />
      <fog attach="fog" args={['#243554', 8, 24]} />

      {/* LOCKED LIGHT: Warm sun + violet shadow fill */}
      <ambientLight intensity={0.45} color="#4A3F78" />
      <hemisphereLight args={['#88A9D6', '#1A0E38', 0.55]} />
      <directionalLight
        position={[5.5, 7.5, 4.0]}
        intensity={2.4}
        color="#FFE2B3"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Camera controller */}
      <group position={[-camX, -camY + 1.4, -camZ]}>
        {/* Mud & grass ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#4A4234" roughness={0.92} />
        </mesh>

        {/* Hollow observation oak tree */}
        <group position={[1.25, 0, -0.8]}>
          <mesh castShadow receiveShadow position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.42, 0.65, 4.4, 12]} />
            <meshStandardMaterial color="#5C4430" roughness={0.9} />
          </mesh>
          {/* Broken branch */}
          <mesh castShadow position={[0.55, 3.2, 0]} rotation={[0, 0, -0.7]}>
            <cylinderGeometry args={[0.1, 0.16, 1.4, 8]} />
            <meshStandardMaterial color="#5C4430" roughness={0.9} />
          </mesh>
        </group>

        {/* Sandbags & trench posts */}
        {[-1.5, -0.9, -0.3].map((x, idx) => (
          <mesh
            key={x}
            castShadow
            receiveShadow
            position={[x, 0.22, 1.2 + (idx % 2) * 0.15]}
          >
            <boxGeometry args={[0.68, 0.44, 0.42]} />
            <meshStandardMaterial color="#8A7B5E" roughness={0.95} />
          </mesh>
        ))}

        {/* Distant field guns (visible in POV shot) */}
        {[-2.2, 0, 2.2].map((x) => (
          <mesh key={x} castShadow position={[x, 0.35, -7.5]}>
            <boxGeometry args={[0.9, 0.7, 1.6]} />
            <meshStandardMaterial color="#27272A" roughness={0.7} />
          </mesh>
        ))}

        {/* Expressive 2D flat-paint character card */}
        <CharacterCard position={[0.15, 0, 0.25]} mood={mood} scale={1.05} />
      </group>
    </>
  );
};

export const TrialShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const activeCaption = CAPTIONS.find((c) => frame >= c.start && frame < c.end);
  const isPov = frame >= 240;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ fov: 48, near: 0.1, far: 60, position: [0, 1.5, 4.5] }}
      >
        <WorldScene frame={frame} />
      </ThreeCanvas>

      {/* Binocular POV overlay in final 4s */}
      {isPov && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 48%, transparent 34%, rgba(5, 7, 12, 0.96) 35%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Viral 1-2 word centered punchy captions */}
      {activeCaption && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '56%',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
              fontSize: 74,
              fontWeight: 900,
              color: '#FFFFFF',
              letterSpacing: '0.02em',
              textShadow:
                '0 6px 0 #000000, -4px -4px 0 #000000, 4px -4px 0 #000000, -4px 4px 0 #000000, 4px 4px 0 #000000',
            }}
          >
            {activeCaption.text}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
