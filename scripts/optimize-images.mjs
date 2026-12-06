#!/usr/bin/env node
/**
 * Optimise photographs and artwork for phones:  npm run optimize-images
 *
 * - Resizes every image in src/assets/images/ so its longest edge is at most
 *   1800 px (photos) or 1400 px (caricatures, artwork, decorations).
 * - Fixes phone-camera rotation (EXIF) and strips location metadata.
 * - Re-encodes in the same format and file name, so config/assets.ts needs no
 *   changes: JPEG (quality 80, progressive), PNG (palette, keeps transparency),
 *   WebP (quality 80).
 * - Keeps an untouched copy of every original in image-originals/ first.
 * - Makes a small grid version of each photo in images/gallery/ (in
 *   images/gallery/thumbs/), so the gallery loads quickly; the full photo
 *   loads only when a guest taps it.
 *
 * Safe to run repeatedly: images that are already small are skipped.
 */
import { copyFile, mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const imagesDir = join(root, 'src', 'assets', 'images');
const backupDir = join(root, 'image-originals');
const PHOTO_EDGE = 1800;
const ART_EDGE = 1400;
const SKIP_BELOW_BYTES = 350 * 1024;
const THUMB_EDGE = 1080;
const galleryDir = join(imagesDir, 'gallery');

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;
let processed = 0;
let saved = 0;

for await (const file of walk(imagesDir)) {
  const ext = extname(file).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) continue;
  const rel = relative(imagesDir, file);
  if (/^gallery[\\/]thumbs[\\/]/.test(rel)) continue;
  const isArt = /^(caricatures|decorations|events[\\/](?!venue))/.test(rel);
  const maxEdge = isArt ? ART_EDGE : PHOTO_EDGE;

  const before = (await stat(file)).size;
  const meta = await sharp(file).metadata();
  const longest = Math.max(meta.width ?? 0, meta.height ?? 0);
  if (before < SKIP_BELOW_BYTES && longest <= maxEdge) {
    console.log(`  ✓ ${rel} — already light (${kb(before)}, ${longest}px)`);
    continue;
  }

  const backup = join(backupDir, rel);
  await mkdir(dirname(backup), { recursive: true });
  try {
    await stat(backup);
  } catch {
    await copyFile(file, backup);
  }

  let pipeline = sharp(file).rotate().resize({ width: maxEdge, height: maxEdge, fit: 'inside', withoutEnlargement: true });
  if (ext === '.png') pipeline = pipeline.png({ palette: true, quality: 88, compressionLevel: 9, effort: 8 });
  else if (ext === '.webp') pipeline = pipeline.webp({ quality: 80, effort: 5 });
  else pipeline = pipeline.jpeg({ quality: 80, progressive: true, mozjpeg: true });

  const output = await pipeline.toBuffer();
  if (output.length >= before && longest <= maxEdge) {
    console.log(`  ✓ ${rel} — kept as is (${kb(before)})`);
    continue;
  }
  await writeFile(file, output);
  processed += 1;
  saved += before - output.length;
  console.log(`  ↓ ${rel} — ${kb(before)} → ${kb(output.length)}`);
}

/* Gallery grid versions: remade whenever the photo is newer than its thumbnail. */
let thumbs = 0;
let galleryFiles = [];
try {
  galleryFiles = await readdir(galleryDir, { withFileTypes: true });
} catch {
  /* no gallery folder */
}
for (const entry of galleryFiles) {
  if (!entry.isFile() || !/\.(jpe?g|png|webp|avif)$/i.test(entry.name)) continue;
  const source = join(galleryDir, entry.name);
  const thumb = join(galleryDir, 'thumbs', entry.name.replace(/\.[^.]+$/, '.webp'));
  let fresh = false;
  try {
    fresh = (await stat(thumb)).mtimeMs >= (await stat(source)).mtimeMs;
  } catch {
    /* no thumbnail yet */
  }
  if (fresh) continue;
  await mkdir(dirname(thumb), { recursive: true });
  await sharp(source)
    .rotate()
    .resize({ width: THUMB_EDGE, height: THUMB_EDGE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 74, effort: 6 })
    .toFile(thumb);
  thumbs += 1;
  console.log(`  + gallery/thumbs/${basename(thumb)} — ${kb((await stat(thumb)).size)}`);
}

console.log(
  processed
    ? `\nOptimised ${processed} image(s), saving ${kb(saved)}. Originals are in image-originals/.`
    : '\nNothing to optimise — all images are already phone-friendly.',
);
if (thumbs) console.log(`Made ${thumbs} gallery thumbnail(s).`);
