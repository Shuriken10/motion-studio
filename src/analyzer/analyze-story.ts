import { StoryboardSchema, type Storyboard } from '../types/storyboard';
import { buildFallbackStoryboard } from './fallback-analyzer';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

function buildPrompt(story: string): string {
  return `You are a viral horror/mystery YouTube Shorts director.
Break the story into 12 to 20 FAST-CUT visual shots (2.5 to 5.5 seconds each, total 60-85 seconds).
Alternate shot types constantly so the viewer never stares at a static frame:
- "character-solo": narrator/protagonist in warm lantern light
- "two-shot": two characters side-by-side in warm light
- "closeup-prop": close-up on a wooden door, window, or object
- "lantern-dark": swaying warm lantern in pitch darkness
- "exterior-house": dark house/bunker silhouette at night
- "table-scene": seated character at a table with a glass/lamp
- "window-slit-pov": vertical crack/doorway peering into the dark

Return ONLY valid JSON:
{
  "title": "short 2-3 word title",
  "genre": "horror" | "mystery" | "suspense" | "survival" | "psychological-twist",
  "totalDurationSeconds": 68,
  "source": "gemini",
  "scenes": [
    {
      "id": "scene-1",
      "index": 0,
      "narration": "short punchy spoken line (5-14 words)",
      "visualDescription": "concise shot note",
      "durationSeconds": 4.2,
      "shotType": "character-solo",
      "expression": "calm" | "speaking" | "warning" | "scared" | "shocked",
      "pose": "stand" | "warn-hand" | "hold-glass" | "hold-lantern" | "peek",
      "sfxCue": "none" | "thud" | "creak" | "riser",
      "voiceTone": "ominous-deep" | "whisper-low" | "tense-mid" | "panic-high" | "chilling-slow",
      "cameraMotion": "push-in" | "pull-out" | "pan-left" | "pan-right" | "shake",
      "propLabel": "window" | "door" | "lantern" | "glass" | "none"
    }
  ]
}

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
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(story) }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      }),
    });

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

    const parsed = JSON.parse(rawText);
    parsed.source = 'gemini';
    const validated = StoryboardSchema.parse(parsed);
    console.log(`[analyzer] Generated ${validated.scenes.length} fast-cut shots via Gemini API.`);
    return validated;
  } catch (error) {
    console.warn(
      `[analyzer] Gemini API unavailable (${error instanceof Error ? error.message : String(error)}). Falling back to manual analyzer.`
    );
    return buildFallbackStoryboard(story);
  }
}
