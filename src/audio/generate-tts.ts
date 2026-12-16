import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Scene, VoiceTone } from '../types/storyboard';

export interface GeneratedSceneAudio {
  sceneId: string;
  wavPath: string;
  durationSeconds: number;
}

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

function edgeProsodyForTone(tone: VoiceTone): { rate: string; pitch: string } {
  switch (tone) {
    case 'chilling-slow':
      return { rate: '-12%', pitch: '-8Hz' };
    case 'whisper-low':
      return { rate: '-8%', pitch: '-6Hz' };
    case 'ominous-deep':
      return { rate: '-6%', pitch: '-10Hz' };
    case 'panic-high':
      return { rate: '+6%', pitch: '+4Hz' };
    case 'tense-mid':
    default:
      return { rate: '-2%', pitch: '-3Hz' };
  }
}

function runCommand(cmd: string, args: string[], stdinText?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: [stdinText !== undefined ? 'pipe' : 'ignore', 'pipe', 'pipe'],
    });

    let stderr = '';
    let settled = false;

    const fail = (err: Error) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    };

    child.stderr?.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    if (stdinText !== undefined && child.stdin) {
      child.stdin.on('error', (err) => {
        fail(new Error(`${cmd} stdin error: ${err.message}`));
      });
    }

    child.on('error', (err) => {
      fail(new Error(`Failed to start ${cmd}: ${err.message}`));
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${cmd} exited with code ${code}: ${stderr.trim().slice(-600)}`));
      }
    });

    if (stdinText !== undefined && child.stdin) {
      child.stdin.write(stdinText);
      child.stdin.end();
    }
  });
}

async function resolveExecutable(envVar: string, venvRelPaths: string[], fallback: string): Promise<string> {
  const fromEnv = process.env[envVar]?.trim();
  if (fromEnv) return fromEnv;

  for (const rel of venvRelPaths) {
    const candidate = path.resolve(rel);
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // try next
    }
  }
  return fallback;
}

async function runEdgeTtsToWav(
  edgeBin: string,
  voice: string,
  text: string,
  tone: VoiceTone,
  outputWav: string
): Promise<void> {
  const tmpMp3 = outputWav.replace(/\.wav$/i, '.mp3');
  const { rate, pitch } = edgeProsodyForTone(tone);

  await runCommand(edgeBin, [
    '--voice',
    voice,
    `--rate=${rate}`,
    `--pitch=${pitch}`,
    '--text',
    text,
    '--write-media',
    tmpMp3,
  ]);

  await runCommand('ffmpeg', [
    '-y',
    '-i',
    tmpMp3,
    '-ar',
    '22050',
    '-ac',
    '1',
    '-c:a',
    'pcm_s16le',
    outputWav,
  ]);

  await fs.rm(tmpMp3, { force: true });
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

  const provider = (process.env.TTS_PROVIDER?.trim() || 'piper').toLowerCase();
  const edgeBin = await resolveExecutable(
    'EDGE_TTS_BIN',
    ['.venv/bin/edge-tts', '.venv/Scripts/edge-tts.exe'],
    'edge-tts'
  );
  const edgeVoice = process.env.EDGE_TTS_VOICE?.trim() || 'hi-IN-MadhurNeural';

  const piperBin = await resolveExecutable(
    'PIPER_BIN',
    ['.venv/bin/piper', '.venv/Scripts/piper.exe'],
    'piper'
  );
  const modelPath =
    process.env.PIPER_MODEL_PATH?.trim() || path.resolve('models/hi_IN-pratham-medium.onnx');

  if (provider !== 'edge') {
    console.log(`[tts] Using Piper binary: ${piperBin}`);
    console.log(`[tts] Using Piper model: ${modelPath}`);
    await fs.access(modelPath).catch(() => {
      throw new Error(`Piper voice model not found at: ${modelPath}`);
    });
  } else {
    console.log(`[tts] Using Edge Neural TTS (${edgeVoice}) with Piper fallback`);
  }

  const results: GeneratedSceneAudio[] = [];

  for (const scene of scenes) {
    const cleanNarration = scene.narration.replace(/\s+/g, ' ').trim();
    if (!/[\p{L}\p{N}]/u.test(cleanNarration)) {
      console.warn(`[tts] Skipping empty narration for ${scene.id}`);
      continue;
    }

    const wavPath = path.join(audioDir, `${scene.id}.wav`);
    if (provider === 'edge') {
      try {
        console.log(`[tts] Edge TTS ${scene.id} (${scene.voiceTone}, ${edgeVoice})...`);
        await runEdgeTtsToWav(edgeBin, edgeVoice, cleanNarration, scene.voiceTone, wavPath);
      } catch (err) {
        console.warn(
          `[tts] Edge TTS failed for ${scene.id} (${err instanceof Error ? err.message : String(err)}), falling back to Piper.`
        );
        await runPiperWithLength(piperBin, modelPath, cleanNarration, scene.voiceTone, wavPath);
      }
    } else {
      await runPiperWithLength(piperBin, modelPath, cleanNarration, scene.voiceTone, wavPath);
    }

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

async function runPiperWithLength(
  piperBin: string,
  modelPath: string,
  cleanNarration: string,
  tone: VoiceTone,
  wavPath: string
): Promise<void> {
  const lengthScale = lengthScaleForTone(tone);
  console.log(`[tts] Piper ${path.basename(wavPath)} (${tone}, scale=${lengthScale})...`);
  await runCommand(
    piperBin,
    ['--model', modelPath, '--length_scale', lengthScale, '--output_file', wavPath],
    cleanNarration + '\n'
  );
}
