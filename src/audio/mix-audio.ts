import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { SyncedScene } from '../types/storyboard';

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
        reject(new Error(`ffmpeg exited with code ${code}:\n${stderr.slice(-1400)}`));
      }
    });
  });
}

/**
 * Mixes per-scene Piper TTS narration with a mysterious horror/suspense soundscape:
 * - Deep detuned sub-bass drone + eerie night wind
 * - Cinematic thuds and tension risers on key shot cuts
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

  // 1. Per-scene trimmed Piper narration
  scenes.forEach((scene, idx) => {
    if (!scene.audioFile) {
      throw new Error(`Missing audioFile for ${scene.id}`);
    }
    inputs.push('-i', scene.audioFile);
    const delayMs = Math.round((scene.startFrame / fps) * 1000) + 120;
    const label = `v${idx}`;
    const trimFilter =
      scene.audioDurationSeconds && scene.audioDurationSeconds > 0.1
        ? `atrim=0:${scene.audioDurationSeconds.toFixed(3)},afade=t=out:st=${Math.max(
            0,
            scene.audioDurationSeconds - 0.04
          ).toFixed(3)}:d=0.04,`
        : '';
    filterParts.push(
      `[${idx}:a]${trimFilter}aresample=44100,adelay=${delayMs}|${delayMs},volume=1.35[${label}]`
    );
    mixLabels.push(`[${label}]`);
  });

  // 2. Ominous dark horror drone (55Hz sub + 58.27Hz minor-2nd tension + 82.4Hz fifth)
  const droneIdx = scenes.length;
  inputs.push(
    '-f',
    'lavfi',
    '-t',
    totalSeconds,
    '-i',
    `aevalsrc=(0.065*sin(2*PI*55*t)+0.045*sin(2*PI*58.27*t)+0.035*sin(2*PI*82.41*t))*(0.75+0.25*sin(2*PI*0.18*t)):s=44100:c=stereo`
  );
  filterParts.push(
    `[${droneIdx}:a]lowpass=f=340,afade=t=in:st=0:d=0.8,afade=t=out:st=${Math.max(
      1,
      Number(totalSeconds) - 1.5
    ).toFixed(2)}:d=1.5[drone]`
  );
  mixLabels.push('[drone]');

  // 3. Eerie night wind texture
  const windIdx = scenes.length + 1;
  inputs.push(
    '-f',
    'lavfi',
    '-t',
    totalSeconds,
    '-i',
    'anoisesrc=color=pink:amplitude=0.045:sample_rate=44100'
  );
  filterParts.push(
    `[${windIdx}:a]bandpass=f=380:width_type=h:w=220,aformat=channel_layouts=stereo,afade=t=in:st=0:d=1.0,afade=t=out:st=${Math.max(
      1,
      Number(totalSeconds) - 1.5
    ).toFixed(2)}:d=1.5[wind]`
  );
  mixLabels.push('[wind]');

  // 4. Key-cut SFX (thud / creak / riser)
  let nextInputIdx = scenes.length + 2;
  scenes.forEach((scene) => {
    if (scene.sfxCue === 'none') return;
    const delayMs = Math.max(0, Math.round((scene.startFrame / fps) * 1000));
    const sfxLabel = `sfx_${scene.index}`;

    if (scene.sfxCue === 'thud') {
      inputs.push(
        '-f',
        'lavfi',
        '-t',
        '0.55',
        '-i',
        'aevalsrc=0.28*sin(2*PI*(58-22*t)*t)*exp(-6*t):s=44100:c=stereo'
      );
      filterParts.push(
        `[${nextInputIdx}:a]lowpass=f=180,adelay=${delayMs}|${delayMs}[${sfxLabel}]`
      );
    } else if (scene.sfxCue === 'riser') {
      inputs.push(
        '-f',
        'lavfi',
        '-t',
        '1.1',
        '-i',
        'aevalsrc=0.07*(sin(2*PI*(260+180*t)*t)+sin(2*PI*(275+185*t)*t))*min(1,t/0.7)*exp(-1.2*max(0,t-0.7)):s=44100:c=stereo'
      );
      filterParts.push(
        `[${nextInputIdx}:a]highpass=f=220,adelay=${delayMs}|${delayMs}[${sfxLabel}]`
      );
    } else {
      // creak
      inputs.push(
        '-f',
        'lavfi',
        '-t',
        '0.45',
        '-i',
        'aevalsrc=0.09*sin(2*PI*(320+90*sin(2*PI*14*t))*t)*exp(-5*t):s=44100:c=stereo'
      );
      filterParts.push(
        `[${nextInputIdx}:a]bandpass=f=450:w=280,adelay=${delayMs}|${delayMs}[${sfxLabel}]`
      );
    }

    mixLabels.push(`[${sfxLabel}]`);
    nextInputIdx += 1;
  });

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

  console.log(`[audio] Mixed horror soundscape + ${scenes.length} narration clips -> ${outputPath}`);
  return outputPath;
}
