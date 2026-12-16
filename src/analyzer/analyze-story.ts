
import { StoryboardSchema, type Storyboard } from '../types/storyboard.js';
import { buildFallbackStoryboard } from './fallback-analyzer.js';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function buildPrompt(story: string): string {
  return `You are a 2D motion-graphics director. Convert the story below into a vertical 9:16 video storyboard.
Requirements:
- Return ONLY valid JSON matching this exact structure:
{
  "title": "short catchy title (max 80 chars)",
  "characterName": "protagonist name",
  "characterPalette": {
    "skin": "#hex",
    "hair": "#hex",
    "outfit": "#hex",
    "accent": "#hex"
  },
  "totalDurationSeconds": 72,
  "source": "gemini",
  "scenes": [
    {
      "id": "scene-1",
      "index": 0,
      "headline": "2-4 word kinetic title",
      "narration": "clear spoken narration for this scene",
      "visualDescription": "concise 2D motion graphics visual note",
      "durationSeconds": 11,
      "theme": "dawn" | "ocean" | "emerald" | "amber" | "violet" | "midnight",
      "characterMood": "neutral" | "curious" | "focused" | "determined" | "happy" | "celebrating",
      "characterAction": "idle" | "wave" | "think" | "walk" | "celebrate",
      "cameraMotion": "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "drift",
      "transition": "fade" | "slide-up" | "zoom-cut",
      "accentShape": "circles" | "rings" | "triangles" | "grid" | "stars"
    }
  ]
}
- Create 6 to 9 scenes.
- Sum of durationSeconds MUST be between 60 and 90 seconds.
- Keep narration natural and faithful to the story.

STORY:
${story}`;
}

export async function analyzeStory(story: string): Promise<Storyboard> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    console.log('[analyzer] GEMINI_API_KEY not set — using manual fallback analyzer.');
    return buildFallbackStoryboard(story);
  }

  try {
    const response = await fetch(
      `${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildPrompt(story) }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.4,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error('Empty response from Gemini API');
    }

    const parsed: unknown = JSON.parse(rawText);

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !('scenes' in parsed) ||
      !Array.isArray(parsed.scenes)
    ) {
      throw new Error('Invalid Gemini storyboard structure');
    }

    const candidate = parsed as {
      scenes: Array<Record<string, unknown>>;
      [key: string]: unknown;
    };

    if (candidate.scenes.length < 6 || candidate.scenes.length > 9) {
      throw new Error('Gemini must generate between 6 and 9 scenes');
    }

    const rawDurations: unknown[] = candidate.scenes.map(
      (scene) => scene.durationSeconds
    );

    const invalidDuration = rawDurations.some(
      (duration) =>
        typeof duration !== 'number' ||
        !Number.isFinite(duration) ||
        duration < 5 ||
        duration > 18
    );

    if (invalidDuration) {
      throw new Error('Gemini generated invalid scene durations');
    }

    // Durations have been checked above, so they are safe to treat as numbers.
    const durations = rawDurations as number[];

    const actualTotal = Number(
      durations.reduce((sum: number, duration: number) => sum + duration, 0).toFixed(2)
    );

    if (actualTotal < 60 || actualTotal > 90) {
      throw new Error(
        `Gemini scene durations total ${actualTotal}s, expected 60-90s`
      );
    }

    candidate.source = 'gemini';
    candidate.totalDurationSeconds = actualTotal;

    const validated = StoryboardSchema.parse(candidate);

    console.log(
      `[analyzer] Generated ${validated.scenes.length} scenes via Gemini API.`
    );

    return validated;
  } catch (error) {
    console.warn(
      `[analyzer] Gemini API unavailable (${error instanceof Error ? error.message : String(error)}). Falling back to manual analyzer.`
    );

    return buildFallbackStoryboard(story);
  }
}

// CLI entrypoint for quick standalone testing
if (import.meta.url === `file://${process.argv[1]}`) {
  const fs = await import('node:fs/promises');
  const storyPath = process.argv[2] ?? 'stories/sample-story.txt';
  const story = await fs.readFile(storyPath, 'utf-8');
  const storyboard = await analyzeStory(story);

  console.log(JSON.stringify(storyboard, null, 2));
}
