import fs from 'node:fs/promises';
import path from 'node:path';
import { analyzeStory } from '../analyzer/analyze-story.js';
import { generateSceneNarration } from '../audio/generate-tts.js';
import { mixSyncedAudio } from '../audio/mix-audio.js';
import type { RenderProps, SyncedScene } from '../types/storyboard.js';

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;
const MIN_DURATION_SEC = 60;
const MAX_DURATION_SEC = 90;

function fitSceneDurationsToBounds(audioDurations: number[]): number[] {
  // Give each scene at least its spoken audio + 1.2s breathing room
  const durations = audioDurations.map((d) => Math.max(d + 1.2, 5.5));
  let total = durations.reduce((a, b) => a + b, 0);

  if (total < MIN_DURATION_SEC) {
    const extraPerScene = (MIN_DURATION_SEC + 2 - total) / durations.length;
    return durations.map((d) => Number((d + extraPerScene).toFixed(2)));
  }

  if (total > MAX_DURATION_SEC) {
    // Trim padding first without cutting into spoken audio (+ 0.4s minimum)
    const minAllowed = audioDurations.map((d) => d + 0.4);
    const minTotal = minAllowed.reduce((a, b) => a + b, 0);

    if (minTotal <= MAX_DURATION_SEC) {
      const availablePadding = MAX_DURATION_SEC - 1 - minTotal;
      const currentPadding = total - minTotal;
      const ratio = currentPadding > 0 ? availablePadding / currentPadding : 0;
      return durations.map((d, i) =>
        Number((minAllowed[i] + (d - minAllowed[i]) * ratio).toFixed(2))
      );
    }

    // Extreme case: scale down proportionally if story was very long
    const scale = (MAX_DURATION_SEC - 1) / total;
    total = MAX_DURATION_SEC - 1;
    return durations.map((d) => Number((d * scale).toFixed(2)));
  }

  return durations.map((d) => Number(d.toFixed(2)));
}

async function main() {
  const outDir = path.resolve('output');
  await fs.mkdir(outDir, { recursive: true });

  const envStory = process.env.STORY_TEXT?.trim();
  const storyFile = process.argv[2] ?? 'stories/sample-story.txt';
  const storyText = envStory && envStory.length > 0
    ? envStory
    : await fs.readFile(storyFile, 'utf-8');

  console.log('[pipeline] Step 1: Analyzing story...');
  const storyboard = await analyzeStory(storyText);

  console.log('[pipeline] Step 2: Generating Piper TTS narration...');
  const audioDir = path.join(outDir, 'audio');
  const ttsResults = await generateSceneNarration(storyboard.scenes, audioDir);

  const fittedDurations = fitSceneDurationsToBounds(
    ttsResults.map((r) => r.durationSeconds)
  );

  let frameCursor = 0;
  const syncedScenes: SyncedScene[] = storyboard.scenes.map((scene, idx) => {
    const durationSec = fittedDurations[idx];
    const durationInFrames = Math.round(durationSec * FPS);
    const synced: SyncedScene = {
      ...scene,
      durationSeconds: durationSec,
      startFrame: frameCursor,
      durationInFrames,
      audioFile: ttsResults[idx].wavPath,
    };
    frameCursor += durationInFrames;
    return synced;
  });

  const totalSeconds = (frameCursor / FPS).toFixed(2);
  console.log(
    `[pipeline] Synced ${syncedScenes.length} scenes -> ${totalSeconds}s (${frameCursor} frames @ ${FPS}fps)`
  );

  console.log('[pipeline] Step 3: Mixing synced audio + ambient pad...');
  const audioTrackPath = path.join(outDir, 'audio-mix.m4a');
  await mixSyncedAudio(syncedScenes, FPS, frameCursor, audioTrackPath);

  const renderProps: RenderProps = {
    title: storyboard.title,
    characterName: storyboard.characterName,
    characterPalette: storyboard.characterPalette,
    fps: FPS,
    width: WIDTH,
    height: HEIGHT,
    totalDurationInFrames: frameCursor,
    audioTrackPath,
    scenes: syncedScenes,
  };

  await fs.writeFile(
    path.join(outDir, 'storyboard.json'),
    JSON.stringify(storyboard, null, 2),
    'utf-8'
  );
  await fs.writeFile(
    path.join(outDir, 'render-props.json'),
    JSON.stringify(renderProps, null, 2),
    'utf-8'
  );

  console.log('[pipeline] Preparation complete -> output/render-props.json');
}

main().catch((err) => {
  console.error('[pipeline] Fatal error:', err);
  process.exit(1);
});
