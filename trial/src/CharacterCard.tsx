import React, { useMemo } from 'react';
import * as THREE from 'three';

export type TrialMood = 'smug' | 'focused' | 'shocked';

function drawCharacterTexture(mood: TrialMood): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 768);

  // Warm rim glow crescent on right side (facing lantern/sun)
  ctx.save();
  ctx.fillStyle = 'rgba(255, 200, 110, 0.75)';
  ctx.beginPath();
  ctx.arc(266, 225, 114, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.fill();
  ctx.restore();

  // Legs
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(220, 540);
  ctx.lineTo(205, 705);
  ctx.moveTo(292, 540);
  ctx.lineTo(308, 705);
  ctx.stroke();

  // Boots
  ctx.fillStyle = '#27272A';
  ctx.beginPath();
  ctx.ellipse(198, 712, 28, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(314, 712, 28, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Coat (flat-paint blue-grey uniform with thick ink outline)
  ctx.fillStyle = '#5B7A96';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(174, 330, 164, 225, 36);
  ctx.fill();
  ctx.stroke();

  // Coat shadow side (violet-tinted, away from light)
  ctx.fillStyle = 'rgba(26, 14, 56, 0.28)';
  ctx.beginPath();
  ctx.roundRect(174, 330, 58, 225, [36, 0, 0, 36]);
  ctx.fill();

  // Belt & brass buckle
  ctx.fillStyle = '#5C3A21';
  ctx.fillRect(176, 446, 160, 26);
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(240, 444, 32, 30);

  // Arms
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(176, 362);
  ctx.lineTo(132, 468);
  ctx.moveTo(336, 362);
  ctx.lineTo(mood === 'focused' ? 350 : 382, mood === 'focused' ? 280 : 458);
  ctx.stroke();

  // Head (wide cartoon bean shape)
  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(256, 226, 108, 96, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lilac face shade on left side (away from sun)
  ctx.fillStyle = 'rgba(139, 92, 246, 0.16)';
  ctx.beginPath();
  ctx.ellipse(216, 226, 66, 90, 0, Math.PI * 0.5, Math.PI * 1.5);
  ctx.fill();

  // Helmet
  ctx.fillStyle = '#64748B';
  ctx.beginPath();
  ctx.ellipse(256, 160, 126, 38, -0.05, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(256, 168, 138, 18, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes & eyebrows
  ctx.fillStyle = '#0F172A';
  if (mood === 'shocked') {
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(222, 222, 22, 0, Math.PI * 2);
    ctx.arc(290, 222, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(224, 222, 7, 0, Math.PI * 2);
    ctx.arc(292, 222, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(222, 224, 12, 0, Math.PI * 2);
    ctx.arc(290, 224, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brows
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 10;
  ctx.beginPath();
  if (mood === 'focused') {
    ctx.moveTo(198, 196);
    ctx.lineTo(240, 206);
    ctx.moveTo(314, 196);
    ctx.lineTo(272, 206);
  } else {
    ctx.moveTo(198, 198);
    ctx.lineTo(240, 192);
    ctx.moveTo(272, 192);
    ctx.lineTo(314, 198);
  }
  ctx.stroke();

  // Mouth
  ctx.beginPath();
  if (mood === 'shocked') {
    ctx.fillStyle = '#0F172A';
    ctx.ellipse(256, 274, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'smug') {
    ctx.moveTo(226, 266);
    ctx.quadraticCurveTo(258, 286, 290, 260);
    ctx.stroke();
  } else {
    ctx.moveTo(234, 272);
    ctx.lineTo(278, 272);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface CharacterCardProps {
  position: [number, number, number];
  mood: TrialMood;
  scale?: number;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  position,
  mood,
  scale = 1,
}) => {
  const texture = useMemo(() => drawCharacterTexture(mood), [mood]);

  return (
    <group position={position} scale={[scale, scale, 1]}>
      <mesh castShadow receiveShadow position={[0, 1.1 * scale, 0]}>
        <planeGeometry args={[1.5, 2.25]} />
        <meshStandardMaterial
          map={texture}
          transparent
          alphaTest={0.45}
          side={THREE.DoubleSide}
          roughness={0.85}
        />
      </mesh>
      {/* Violet contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.55, 24]} />
        <meshBasicMaterial color="#1A0E38" transparent opacity={0.55} />
      </mesh>
    </group>
  );
};
