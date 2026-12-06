/**
 * Resolves the asset paths in config/assets.ts to real URLs.
 *
 * Every file under src/assets/ is discovered at build time, so a missing
 * photograph never causes a broken image or a 404: the resolver returns null
 * and components render their placeholder instead.
 */
const files = import.meta.glob<string>(
  '../assets/**/*.{jpg,jpeg,png,webp,avif,gif,svg,JPG,JPEG,PNG,WEBP,AVIF,mp3,m4a,aac,ogg,oga,wav,MP3,M4A,mp4,webm,MP4}',
  { eager: true, query: '?url', import: 'default' },
);

const byPath = new Map<string, string>();
for (const [key, url] of Object.entries(files)) byPath.set(key.replace(/^\.\.\/assets\//, ''), url);

const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'svg', 'JPG', 'JPEG', 'PNG', 'WEBP', 'AVIF'];
const AUDIO_EXTENSIONS = ['mp3', 'm4a', 'aac', 'ogg', 'oga', 'wav', 'MP3', 'M4A'];
const VIDEO_EXTENSIONS = ['mp4', 'webm', 'MP4'];

/** Returns a URL for the asset, or null when the file doesn't exist yet. */
export function resolveAsset(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('/') || path.startsWith('data:')) return path;

  const clean = path.replace(/^\.?\//, '').replace(/^(src\/)?assets\//, '');
  const direct = byPath.get(clean);
  if (direct) return direct;

  // Same name, different extension (e.g. couple.webp instead of couple.jpg).
  // A video's poster image lives beside it, so only the file's own extension
  // decides which list to try.
  const stem = clean.replace(/\.[^./]+$/, '');
  const ext = clean.slice(stem.length + 1).toLowerCase();
  const candidates = clean.startsWith('audio/') || AUDIO_EXTENSIONS.some((e) => e.toLowerCase() === ext)
    ? AUDIO_EXTENSIONS
    : VIDEO_EXTENSIONS.some((e) => e.toLowerCase() === ext)
      ? VIDEO_EXTENSIONS
      : IMAGE_EXTENSIONS;
  for (const candidate of candidates) {
    const match = byPath.get(`${stem}.${candidate}`);
    if (match) return match;
  }
  return null;
}

/**
 * The small grid version of a gallery photo (made by `npm run optimize-images`
 * in a `thumbs/` folder beside it), or the full photo when there is none.
 */
export function resolveThumb(path: string): string | null {
  const thumb = path.replace(/([^/]+)$/, 'thumbs/$1');
  return resolveAsset(thumb) ?? resolveAsset(path);
}
