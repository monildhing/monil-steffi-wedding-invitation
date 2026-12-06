#!/usr/bin/env node
/**
 * Shrink a camera clip for phones:
 *
 *   npm run optimize-video -- <clip> [name]
 *   npm run optimize-video -- image-originals/069A0033.MP4 sangeet
 *
 * - Writes src/assets/video/<name>.mp4: at most 1280 px on its long edge
 *   (720p), at most 30 fps (50 fps becomes 25 and 60 becomes 30: dropping
 *   every other frame keeps motion smooth), H.264 without sound (the clip plays
 *   silently), which every phone and WhatsApp's in-app browser can play. The data needed to start playing is moved to the
 *   front of the file, so it starts before it has fully downloaded.
 * - Writes src/assets/video/<name>-poster.jpg, a still shown before it loads.
 * - The original clip is not changed. Keep it out of public/ and src/, or it
 *   ships with the site.
 *
 * Needs ffmpeg:  sudo apt install ffmpeg  ·  brew install ffmpeg  ·  winget install ffmpeg
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [input, name = 'sangeet'] = process.argv.slice(2);

if (!input) {
  console.error('Usage: npm run optimize-video -- <clip> [name]\n  e.g. npm run optimize-video -- image-originals/069A0033.MP4 sangeet');
  process.exit(1);
}
const source = resolve(input);
if (!existsSync(source)) {
  console.error(`No file at ${source}`);
  process.exit(1);
}
if (spawnSync('ffmpeg', ['-version']).error) {
  console.error('ffmpeg is not installed. Install it first:\n  Ubuntu/Debian: sudo apt install ffmpeg\n  macOS: brew install ffmpeg\n  Windows: winget install ffmpeg');
  process.exit(1);
}

const outDir = join(root, 'src', 'assets', 'video');
const video = join(outDir, `${name}.mp4`);
const poster = join(outDir, `${name}-poster.jpg`);
mkdirSync(outDir, { recursive: true });

/** Source frame rate (e.g. 50), or null when ffprobe can't tell. */
function sourceFps() {
  const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', source], {
    encoding: 'utf8',
  });
  const [num, den = '1'] = (probe.stdout ?? '').trim().split('/');
  const fps = Number(num) / Number(den);
  return Number.isFinite(fps) && fps > 0 ? fps : null;
}

// Above 30 fps, keep every 2nd (or 3rd, 4th…) frame, so the result is evenly spaced.
// If the rate is unknown, let ffmpeg cap it at 30.
const fps = sourceFps();
const step = fps ? Math.ceil(fps / 30 - 0.01) : 1;
const fpsFilter = fps && step > 1 ? [`fps=${Math.round((fps / step) * 1000) / 1000}`] : [];
const fpsCap = fps ? [] : ['-fpsmax', '30'];

const run = (args) => {
  // Errors only: camera clips trigger harmless notices (edit lists, full-range colour) that look alarming.
  const result = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-stats', '-y', ...args], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
};
const mb = (file) => `${(statSync(file).size / 1024 / 1024).toFixed(1)} MB`;

console.log(`Compressing ${input} → src/assets/video/${name}.mp4 …`);
run([
  '-i', source,
  // Fit within 1280×1280 (never enlarge), keeping the shape; even sizes for H.264; video (TV) colour range.
  '-vf',
  [...fpsFilter, "scale=w='min(1280,iw)':h='min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2:out_range=tv"].join(','),
  ...fpsCap,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-maxrate', '2M', '-bufsize', '4M',
  '-profile:v', 'high', '-level:v', '4.0', '-pix_fmt', 'yuv420p',
  // No sound track: the clip always plays silently, so it would only cost guests data.
  '-an',
  '-movflags', '+faststart',
  '-map_metadata', '-1',
  video,
]);

console.log('Saving the poster still …');
run(['-ss', '1', '-i', video, '-frames:v', '1', '-q:v', '4', '-update', '1', poster]);

console.log(`\nDone: ${name}.mp4 (${mb(source)} → ${mb(video)}), ${name}-poster.jpg (${Math.round(statSync(poster).size / 1024)} KB).`);
if (statSync(video).size > 8 * 1024 * 1024) {
  console.log('It is still over 8 MB: consider a shorter clip, or raise -crf to 29–30 in scripts/optimize-video.mjs.');
}
