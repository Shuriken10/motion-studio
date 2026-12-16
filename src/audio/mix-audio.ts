import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { SyncedScene } from '../types/storyboard.js';

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', (err) => {
      reject(new Error(`Failed to start ffmpeg: ${err.message}`));
    });
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`ffmpeg exited with code ${code}:\n${stderr.slice(-1200)}`));
      }
    });
  });
}

/**
 * Combines per-scene Piper WAV tracks at their exact start timestamps
 * with a gentle procedural ambient background pad (100% copyright-free).
 */
export async function mixSyncedAudio(
  scenes: SyncedScene[],
  fps: number,
  totalDurationInFrames: number,
  outputPath: string
): Promise<string> {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  const totalSeconds = (totalDurationInFrames / fps).toFixed(2);

  const inputs: string[] = [];
  const filterParts: string[] = [];
  const mixLabels: string[] = [];

  // Input 0..N-1: scene narration WAVs
  scenes.forEach((scene, idx) => {
    if (!scene.audioFile) {
      throw new Error(`Missing audioFile for ${scene.id}`);
    }
    inputs.push('-i', scene.audioFile);
    const delayMs = Math.round((scene.startFrame / fps) * 1000) + 250; // 250ms lead-in
    const label = `v${idx}`;
    const trimFilter =
      scene.audioDurationSeconds && scene.audioDurationSeconds > 0.1
        ? `atrim=0:${scene.audioDurationSeconds.toFixed(3)},afade=t=out:st=${Math.max(
            0,
            scene.audioDurationSeconds - 0.04
          ).toFixed(3)}:d=0.04,`
        : '';
    filterParts.push(
      `[${idx}:a]${trimFilter}aresample=44100,adelay=${delayMs}|${delayMs},volume=1.15[${label}]`
    );
    mixLabels.push(`[${label}]`);
  });

  // Procedural soft ambient chord pad (A major7-ish warm frequencies) via lavfi
  const padInputIdx = scenes.length;
  inputs.push(
    '-f',
    'lavfi',
    '-t',
    totalSeconds,
    '-i',
    `aevalsrc=0.025*sin(2*PI*220*t)+0.018*sin(2*PI*277.18*t)+0.015*sin(2*PI*329.63*t):s=44100:c=stereo`
  );
  filterParts.push(
    `[${padInputIdx}:a]lowpass=f=480,afade=t=in:st=0:d=1.5,afade=t=out:st=${Math.max(
      1,
      Number(totalSeconds) - 2
    ).toFixed(2)}:d=2[bgm]`
  );
  mixLabels.push('[bgm]');

  const filterComplex = [
    ...filterParts,
    `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=longest:normalize=0,apad=whole_dur=${totalSeconds},alimiter=limit=0.95[outa]`,
  ].join(';');

  await runFfmpeg([
    '-y',
    ...inputs,
    '-filter_complex',
    filterComplex,
    '-map',
    '[outa]',
    '-t',
    totalSeconds,
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    outputPath,
  ]);

  console.log(`[audio] Mixed synced narration + ambient pad -> ${outputPath}`);
  return outputPath;
}
