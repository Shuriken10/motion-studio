
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { Scene } from '../types/storyboard.js';

export interface GeneratedSceneAudio {
  sceneId: string;
  wavPath: string;
  durationSeconds: number;
}

async function resolvePiperBin(): Promise<string> {
  const fromEnv = process.env.PIPER_BIN?.trim();

  const candidates = [
    ...(fromEnv ? [fromEnv] : []),
    path.resolve('.venv/bin/piper'),
    path.resolve('.venv/Scripts/piper.exe'),
  ];

  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      console.log(`[tts] Found Piper executable: ${candidate}`);
      return candidate;
    } catch {
      // Try next candidate
    }
  }

  if (fromEnv) {
    throw new Error(
      `PIPER_BIN is set but the executable was not found: ${fromEnv}`
    );
  }

  return 'piper';
}

function runPiper(
  piperBin: string,
  modelPath: string,
  text: string,
  outputWav: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      piperBin,
      ['--model', modelPath, '--output_file', outputWav],
      { stdio: ['pipe', 'pipe', 'pipe'] }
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
      fail(new Error(`Piper stdin error: ${err.message}`));
    });

    child.on('error', (err) => {
      fail(
        new Error(
          `Failed to start Piper TTS (${piperBin}): ${err.message}`
        )
      );
    });

    child.on('close', (code) => {
      if (settled) return;

      settled = true;

      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `Piper exited with code ${code}.\n${stderr.trim()}`
          )
        );
      }
    });

    child.stdin.end(text.trim() + '\n');
  });
}

/**
 * Parses a standard PCM WAV header to determine duration.
 */
export async function getWavDurationSeconds(
  wavPath: string
): Promise<number> {
  const buf = await fs.readFile(wavPath);

  if (
    buf.toString('ascii', 0, 4) !== 'RIFF' ||
    buf.toString('ascii', 8, 12) !== 'WAVE'
  ) {
    throw new Error(`Invalid WAV file: ${wavPath}`);
  }

  let byteRate = 0;
  let dataSize = 0;
  let offset = 12;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);

    if (chunkId === 'fmt ') {
      if (chunkSize < 16 || offset + 24 > buf.length) {
        throw new Error(`Invalid WAV format chunk: ${wavPath}`);
      }

      byteRate = buf.readUInt32LE(offset + 16);
    } else if (chunkId === 'data') {
      dataSize = chunkSize;
      break;
    }

    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (byteRate <= 0 || dataSize <= 0) {
    throw new Error(
      `Could not determine WAV duration for ${wavPath}`
    );
  }

  return dataSize / byteRate;
}

export async function generateSceneNarration(
  scenes: Scene[],
  audioDir: string
): Promise<GeneratedSceneAudio[]> {
  await fs.mkdir(audioDir, { recursive: true });

  const piperBin = await resolvePiperBin();

  const modelPath =
    process.env.PIPER_MODEL_PATH?.trim() ||
    path.resolve('models/en_US-lessac-medium.onnx');

  console.log(`[tts] Using Piper binary: ${piperBin}`);
  console.log(`[tts] Using Piper model: ${modelPath}`);

  try {
    await fs.access(modelPath);
  } catch {
    throw new Error(
      `Piper voice model not found: ${modelPath}\n` +
      'Check PIPER_MODEL_PATH and ensure the ONNX model exists.'
    );
  }

  const results: GeneratedSceneAudio[] = [];

  for (const scene of scenes) {
    const wavPath = path.join(audioDir, `${scene.id}.wav`);

    console.log(
      `[tts] Synthesizing ${scene.id} (${scene.narration.length} chars)...`
    );

    await runPiper(
      piperBin,
      modelPath,
      scene.narration,
      wavPath
    );

    const durationSeconds = await getWavDurationSeconds(wavPath);

    console.log(
      `[tts] ${scene.id} audio duration: ${durationSeconds.toFixed(2)}s`
    );

    results.push({
      sceneId: scene.id,
      wavPath,
      durationSeconds,
    });
  }

  return results;
}
