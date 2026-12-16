import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Scene, VoiceTone } from '../types/storyboard';

function lengthScaleForTone(tone: VoiceTone): string {
  switch (tone) {
    case 'chilling-slow':
      return '1.16';
    case 'whisper-low':
      return '1.12';
    case 'ominous-deep':
      return '1.08';
    case 'panic-high':
      return '0.90';
    case 'tense-mid':
    default:
      return '0.98';
  }
}

export interface GeneratedSceneAudio {
  sceneId: string;
  wavPath: string;
  durationSeconds: number;
}

async function resolvePiperBin(): Promise<string> {
  const fromEnv = process.env.PIPER_BIN?.trim();
  if (fromEnv) {
    return fromEnv;
  }

  const localVenvCandidates = [
    path.resolve('.venv/bin/piper'),
    path.resolve('.venv/Scripts/piper.exe'),
  ];

  for (const candidate of localVenvCandidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // Try next candidate
    }
  }

  return 'piper';
}

function runPiper(
  piperBin: string,
  modelPath: string,
  text: string,
  outputWav: string,
  lengthScale: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      piperBin,
      ['--model', modelPath, '--length_scale', lengthScale, '--output_file', outputWav],
      {
        stdio: ['pipe', 'pipe', 'pipe'],
      }
    );

    let stderr = '';
    let settled = false;

    const fail = (err: Error) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    };

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.stdin.on('error', (err) => {
      fail(new Error(`Piper stdin error (${piperBin}): ${err.message}`));
    });

    child.on('error', (err) => {
      fail(new Error(`Failed to start Piper TTS (${piperBin}): ${err.message}`));
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Piper exited with code ${code}: ${stderr.trim()}`));
      }
    });

    const cleanText = text.replace(/\s+/g, ' ').trim();
    if (!/[a-zA-Z0-9]/.test(cleanText)) {
      fail(new Error('Refusing to send empty or non-alphanumeric narration to Piper TTS.'));
      return;
    }

    child.stdin.write(cleanText + '\n');
    child.stdin.end();
  });
}

/**
 * Parses a standard PCM WAV header to determine exact duration in seconds.
 */
export async function getWavDurationSeconds(wavPath: string): Promise<number> {
  const buf = await fs.readFile(wavPath);
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error(`Invalid WAV file: ${wavPath}`);
  }

  let byteRate = 0;
  let dataSize = 0;
  let offset = 12;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === 'fmt ') {
      byteRate = buf.readUInt32LE(offset + 16);
    } else if (chunkId === 'data') {
      dataSize = chunkSize;
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (byteRate <= 0 || dataSize <= 0) {
    throw new Error(`Could not determine WAV duration for ${wavPath}`);
  }

  return dataSize / byteRate;
}

export async function generateSceneNarration(
  scenes: Scene[],
  audioDir: string
): Promise<GeneratedSceneAudio[]> {
  await fs.rm(audioDir, { recursive: true, force: true });
  await fs.mkdir(audioDir, { recursive: true });

  const piperBin = await resolvePiperBin();
  const modelPath =
    process.env.PIPER_MODEL_PATH?.trim() || path.resolve('models/en_US-lessac-medium.onnx');

  console.log(`[tts] Using Piper binary: ${piperBin}`);
  console.log(`[tts] Using Piper model: ${modelPath}`);
  await fs.access(modelPath).catch(() => {
    throw new Error(`Piper voice model not found at: ${modelPath}`);
  });

  const results: GeneratedSceneAudio[] = [];

  for (const scene of scenes) {
    const cleanNarration = scene.narration.replace(/\s+/g, ' ').trim();
    if (!/[a-zA-Z0-9]/.test(cleanNarration)) {
      console.warn(`[tts] Skipping empty narration for ${scene.id}`);
      continue;
    }
    const wavPath = path.join(audioDir, `${scene.id}.wav`);
    const lengthScale = lengthScaleForTone(scene.voiceTone);
    console.log(`[tts] Synthesizing ${scene.id} (${scene.voiceTone}, scale=${lengthScale})...`);
    await runPiper(piperBin, modelPath, cleanNarration, wavPath, lengthScale);
    const durationSeconds = await getWavDurationSeconds(wavPath);
    console.log(`[tts] ${scene.id} audio duration: ${durationSeconds.toFixed(2)}s`);
    results.push({
      sceneId: scene.id,
      wavPath,
      durationSeconds,
    });
  }

  return results;
}
