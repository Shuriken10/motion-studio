import type {
  CameraMotion,
  CharacterAction,
  CharacterMood,
  Scene,
  SceneTheme,
  Storyboard,
  TransitionType,
} from '../types/storyboard.js';

const THEMES: SceneTheme[] = ['dawn', 'midnight', 'ocean', 'amber', 'emerald', 'violet'];
const CAMERAS: CameraMotion[] = ['zoom-in', 'pan-right', 'drift', 'pan-left', 'zoom-out'];
const TRANSITIONS: TransitionType[] = ['fade', 'slide-up', 'zoom-cut'];
const SHAPES: Scene['accentShape'][] = ['circles', 'rings', 'triangles', 'grid', 'stars'];

function splitIntoSentences(story: string): string[] {
  const cleaned = story.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
  const raw = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [cleaned];
  return raw.map((s) => s.trim()).filter((s) => s.length > 0);
}

function groupSentencesIntoScenes(sentences: string[], targetScenes = 7): string[] {
  if (sentences.length <= targetScenes) {
    return sentences;
  }
  const groups: string[] = [];
  const perGroup = Math.ceil(sentences.length / targetScenes);
  for (let i = 0; i < sentences.length; i += perGroup) {
    groups.push(sentences.slice(i, i + perGroup).join(' '));
  }
  return groups;
}

function buildHeadline(text: string, index: number): string {
  const words = text
    .replace(/[^\w\s'-]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return `Scene ${index + 1}`;
  return words.slice(0, 4).join(' ');
}

function inferMoodAndAction(
  index: number,
  total: number,
  text: string
): { mood: CharacterMood; action: CharacterAction } {
  const lower = text.toLowerCase();
  if (index === total - 1 || /realiz|moment|success|spark|momentum|win|smile/.test(lower)) {
    return { mood: 'celebrating', action: 'celebrate' };
  }
  if (/fail|struggl|wonder|debug|rain|quiet/.test(lower)) {
    return { mood: 'curious', action: 'think' };
  }
  if (/built|build|page|tool|work|cod|creat/.test(lower)) {
    return { mood: 'focused', action: 'walk' };
  }
  if (/week|month|business|shop|people|happy|told/.test(lower)) {
    return { mood: 'happy', action: 'wave' };
  }
  return index === 0
    ? { mood: 'determined', action: 'idle' }
    : { mood: 'focused', action: 'idle' };
}

function normalizeDurationsToRange(durations: number[], minTotal = 64, maxTotal = 86): number[] {
  const sum = durations.reduce((a, b) => a + b, 0);
  if (sum >= minTotal && sum <= maxTotal) {
    return durations.map((d) => Number(d.toFixed(2)));
  }
  const target = sum < minTotal ? minTotal : maxTotal;
  const factor = target / Math.max(sum, 1);
  return durations.map((d) => {
    const scaled = d * factor;
    return Number(Math.min(18, Math.max(6, scaled)).toFixed(2));
  });
}

/**
 * Deterministic manual fallback analyzer.
 * Converts any raw story into a 60-90 second storyboard without any external AI API.
 */
export function buildFallbackStoryboard(story: string): Storyboard {
  const sentences = splitIntoSentences(story);
  const chunks = groupSentencesIntoScenes(sentences, 6);

  // Ensure at least 5 scenes by splitting long chunks if story is very short
  while (chunks.length < 5) {
    const longestIdx = chunks.reduce(
      (best, cur, idx) => (cur.length > chunks[best].length ? idx : best),
      0
    );
    const words = chunks[longestIdx].split(/\s+/);
    if (words.length < 6) {
      chunks.push('A quiet moment of reflection carries the story forward.');
      continue;
    }
    const mid = Math.ceil(words.length / 2);
    chunks.splice(longestIdx, 1, words.slice(0, mid).join(' '), words.slice(mid).join(' '));
  }

  const rawDurations = chunks.map((chunk) => {
    const wordCount = chunk.split(/\s+/).filter(Boolean).length;
    // ~2.3 words/sec + 2s visual breathing room
    return Math.min(16, Math.max(7, wordCount / 2.3 + 2));
  });

  const durations = normalizeDurationsToRange(rawDurations, 65, 84);

  const scenes: Scene[] = chunks.map((narration, index) => {
    const { mood, action } = inferMoodAndAction(index, chunks.length, narration);
    return {
      id: `scene-${index + 1}`,
      index,
      headline: buildHeadline(narration, index),
      narration,
      visualDescription: `2D illustrated character (${mood}, ${action}) with parallax ${SHAPES[index % SHAPES.length]} in a ${THEMES[index % THEMES.length]} palette.`,
      durationSeconds: durations[index],
      theme: THEMES[index % THEMES.length],
      characterMood: mood,
      characterAction: action,
      cameraMotion: CAMERAS[index % CAMERAS.length],
      transition: TRANSITIONS[index % TRANSITIONS.length],
      accentShape: SHAPES[index % SHAPES.length],
    };
  });

  const totalDurationSeconds = Number(
    scenes.reduce((acc, s) => acc + s.durationSeconds, 0).toFixed(2)
  );

  return {
    title: buildHeadline(chunks[0], 0),
    characterName: 'Maya',
    characterPalette: {
      skin: '#F6C7A6',
      hair: '#1E293B',
      outfit: '#3B82F6',
      accent: '#F59E0B',
    },
    totalDurationSeconds: Math.min(90, Math.max(60, totalDurationSeconds)),
    source: 'manual-fallback',
    scenes,
  };
}
