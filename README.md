# Motion Studio (Prototype)

Automated **1080×1920 (9:16), 30 FPS, 60–90s H.264 MP4** 2D motion-graphics video generator rendered completely in the cloud via **GitHub Actions** — zero local GPU or CPU rendering required.

## Pipeline Overview

1. **Story Input:** Reads `STORY_TEXT` (from GitHub Actions input) or [`stories/sample-story.txt`](stories/sample-story.txt).
2. **Story Analysis ([`src/analyzer/analyze-story.ts`](src/analyzer/analyze-story.ts)):**
   - Uses Google Gemini (`GEMINI_API_KEY`) if configured in GitHub Secrets.
   - Automatically falls back to [`src/analyzer/fallback-analyzer.ts`](src/analyzer/fallback-analyzer.ts) when no API key is set or the API is unavailable.
3. **Free AI Narration ([`src/audio/generate-tts.ts`](src/audio/generate-tts.ts)):** Uses **Piper TTS** (`en_US-lessac-medium`) to synthesize each scene's narration and measures exact WAV duration.
4. **Audio Mix ([`src/audio/mix-audio.ts`](src/audio/mix-audio.ts)):** Uses **FFmpeg** to align narration tracks to each scene's start frame and mixes a subtle, royalty-free procedural ambient pad.
5. **2D Motion Graphics ([`src/remotion/`](src/remotion/Root.tsx)):** Renders 1080×1920 @ 30 FPS React + SVG scenes (animated backgrounds, parallax shapes, consistent 2D character rig, camera pan/zoom, and kinetic captions).
6. **Final Export ([`src/scripts/finalize-video.ts`](src/scripts/finalize-video.ts)):** Uses **FFmpeg** to encode the final H.264 + AAC MP4 (`output/final-video.mp4`) and verifies metadata via `ffprobe`.

## Setup (Free, Private GitHub Repo, No Credit Card)

1. Create a **Private** repository on GitHub.
2. Push this `motion-studio` folder to your private repository.
3. *(Optional)* Add an AI Storyboard key:
   - Go to **Settings → Secrets and variables → Actions → New repository secret**.
   - Name: `GEMINI_API_KEY`, Value: your Gemini API key.
   - If you skip this step, the built-in **manual fallback analyzer** runs automatically with zero API keys.
4. Run your first cloud render:
   - Open the **Actions** tab → **Render 2D Motion Video** → **Run workflow**.
   - Optionally paste a custom story, or leave it blank to render `stories/sample-story.txt`.
5. When the workflow finishes, download **`motion-story-mp4`** from the **Artifacts** section of the workflow run. It contains `final-video.mp4` and `storyboard.json`.
