import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

function runProcess(cmd: string, args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d.toString()));
    child.stderr.on('data', (d) => (stderr += d.toString()));
    child.on('error', (err) => reject(err));
    child.on('close', (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${cmd} exited with ${code}:\n${stderr.slice(-1200)}`));
    });
  });
}

async function main() {
  const outDir = path.resolve('output');
  const rawVideo = path.join(outDir, 'raw-video.mp4');
  const audioMix = path.join(outDir, 'audio-mix.m4a');
  const finalVideo = path.join(outDir, 'final-video.mp4');

  await fs.access(rawVideo);
  await fs.access(audioMix);

  console.log('[finalize] Encoding final H.264 1080x1920 30fps MP4 with FFmpeg...');
  await runProcess('ffmpeg', [
    '-y',
    '-i',
    rawVideo,
    '-i',
    audioMix,
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    '20',
    '-pix_fmt',
    'yuv420p',
    '-r',
    '30',
    '-vf',
    'scale=1080:1920',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-movflags',
    '+faststart',
    '-shortest',
    finalVideo,
  ]);

  const { stdout } = await runProcess('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'stream=codec_name,width,height,r_frame_rate:format=duration,size',
    '-of',
    'json',
    finalVideo,
  ]);

  console.log('[finalize] Output verified via ffprobe:\n' + stdout);
}

main().catch((err) => {
  console.error('[finalize] Fatal error:', err);
  process.exit(1);
});
