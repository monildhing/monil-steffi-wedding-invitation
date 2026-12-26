/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ASSET CONFIGURATION — photographs, caricatures, artwork overrides & music.
 *
 *  HOW TO REPLACE A PLACEHOLDER
 *  1. Drop your file into the matching folder under `src/assets/`.
 *  2. Make sure `src` below points to it (paths are relative to `src/assets/`).
 *     If you keep the suggested file name, you don't need to edit anything:
 *     the site picks the file up automatically. The extension is flexible:
 *     `couple.jpg`, `couple.webp` and `couple.png` all match `images/couple/couple.jpg`.
 *  3. Until a file exists, an elegant built-in placeholder is shown instead.
 *
 *  You can also use an absolute URL (https://…) or a path inside `public/`
 *  that starts with "/" (e.g. "/photos/couple.jpg").
 *
 *  `focus` sets which part of the photo stays visible when it is cropped to fit
 *  its frame (CSS object-position). Faces are usually near the top: "50% 25%".
 *  Set `fit: 'contain'` to never crop a photograph at all.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { CaricatureSlot, EventArtKey, InvitationSideId } from './wedding';

export interface ImageAsset {
  /** Path relative to src/assets/, an absolute URL, or null for the placeholder. */
  src: string | null;
  /** Describe the image for screen readers. */
  alt: string;
  /** CSS object-position, e.g. "50% 25%". Default: "50% 50%". */
  focus?: string;
  /** "cover" fills the frame (may crop the edges), "contain" never crops. */
  fit?: 'cover' | 'contain';
}

/* ─── Photographs ────────────────────────────────────────────────────────── */

export const photos = {
  /** Portrait (≈ 4:5), the central couple photograph. */
  couple: { src: 'images/couple/couple.webp', alt: 'Monil and Steffi smiling at each other under white marble arches', focus: '50% 30%' },
  /**
   * Landscape (3:2), shown in place of `couple` on the evening-only invitations
   * (`couplePhoto` in `invitationSides`); cropped to the same portrait frame.
   */
  prayer: { src: 'images/gallery/mehndi-prayer.webp', alt: 'Hands with bridal mehndi folded in prayer', focus: '60% 50%' },
  /** Portrait (≈ 4:5), shown in the closing "With Love" section. */
  closing: { src: 'images/couple/couple-closing.webp', alt: 'Monil and Steffi framed by carved palace arches', focus: '50% 58%' },
  /** Landscape (≈ 16:10), the venue. */
  venue: { src: 'images/events/venue.webp', alt: 'Hotel Paradise Bliss, Udaipur, lit up at dusk', focus: '54% 50%' },
} satisfies Record<string, ImageAsset>;

/* ─── Photo gallery ─────────────────────────────────────────────────────── */

export interface GalleryPhoto extends ImageAsset {
  src: string;
  /**
   * Room the photo takes in the two-column grid:
   * "wide" spans both columns (landscape photos), "tall" is one column and
   * two rows (portrait photos), "small" is one column and one row (landscape).
   */
  size: 'wide' | 'tall' | 'small';
  /** The invitations it appears on; leave it out for all of them. */
  sides?: InvitationSideId[];
}

/**
 * Shown in the "Moments" section, in this order; tap a photo to see it full
 * screen. Run `npm run optimize-images` after adding one: it also makes the
 * small grid version in images/gallery/thumbs/. The section stays hidden until
 * at least one photo exists, and on the evening-only and Wedding-only invitations (`gallery`
 * in `invitationSides`).
 */
export const gallery: GalleryPhoto[] = [
  { src: 'images/gallery/lake-silhouette.webp', alt: 'Monil and Steffi in silhouette at a palace window above the lake', size: 'wide' },
  { src: 'images/gallery/painted-gateway.webp', alt: 'Monil and Steffi walking hand in hand past a painted gateway', size: 'tall', focus: '50% 60%' },
  { src: 'images/gallery/painted-walls.webp', alt: 'Monil and Steffi smiling in front of colourful painted walls', size: 'small', focus: '45% 40%' },
  { src: 'images/gallery/mehndi-prayer.webp', alt: 'Hands with bridal mehndi folded in prayer', size: 'small', focus: '45% 50%' },
  // The last two are on the bride's invitation only (her Sangeet and Wedding ones have no gallery).
  { src: 'images/gallery/hawa-mahal.webp', alt: 'Monil and Steffi walking in front of Hawa Mahal', size: 'tall', focus: '50% 65%', sides: ['bride'] },
  { src: 'images/gallery/painted-courtyard.webp', alt: 'Monil and Steffi holding hands in a painted courtyard', size: 'tall', focus: '50% 70%', sides: ['bride'] },
];

/* ─── Event videos ───────────────────────────────────────────────────────── */

export interface VideoAsset {
  /** Path relative to src/assets/ (MP4, H.264), or null to keep the artwork. */
  src: string | null;
  /** Still image shown before the video loads (optional). */
  poster: string | null;
  /** Describe the video for screen readers. */
  label: string;
}

/**
 * A short clip that takes the place of an event's artwork, keyed by event id
 * (see config/wedding.ts). It plays silently on a loop while in view, with no
 * sound button. Make the file with `npm run optimize-video` — it shrinks
 * a camera clip to a few MB. The artwork stays until the file exists.
 */
const sangeetVideo: VideoAsset = {
  src: 'video/sangeet.mp4',
  poster: 'video/sangeet-poster.jpg',
  label: 'Monil and Steffi dancing together',
};

export const eventVideos: Partial<Record<string, VideoAsset>> = {
  'sangeet-reception': sangeetVideo,
  /** The bride's invitation (its Sangeet has its own id) shows the same clip. */
  sangeet: sangeetVideo,
};

/* ─── Caricatures ────────────────────────────────────────────────────────── */

/**
 * Bride & groom caricatures, drawn by `node scripts/draw-caricatures.mjs`
 * (edit that script and run it again to change an outfit or colour). A PNG or
 * WebP of the same name works too: delete the SVG and drop the file in.
 * Each slot can use its own pose; reuse one file for several slots if you like.
 */
export const caricatures: Record<CaricatureSlot, ImageAsset> = {
  couple: { src: 'images/caricatures/couple.svg', alt: 'Caricature of Monil and Steffi', fit: 'contain' },
  carnival: { src: 'images/caricatures/carnival.svg', alt: 'Monil and Steffi at the carnival', fit: 'contain' },
  mayra: { src: 'images/caricatures/mayra.svg', alt: 'Monil and Steffi at the Mayra ceremony', fit: 'contain' },
  sangeet: { src: 'images/caricatures/sangeet.svg', alt: 'Monil and Steffi dancing at the Sangeet', fit: 'contain' },
  barat: { src: 'images/caricatures/barat.svg', alt: 'Monil arriving with the Barat', fit: 'contain' },
  closing: { src: 'images/caricatures/closing.svg', alt: 'Monil and Steffi', fit: 'contain' },
};

/* ─── Artwork overrides (optional) ───────────────────────────────────────── */

/**
 * The site ships with hand-drawn SVG artwork. To use commissioned
 * illustrations instead, add the file and set `src` (keep `null` to use the
 * built-in art). A photograph works too: give it `fit: 'cover'` and a `focus`.
 * A list of two photographs shows them side by side; two portrait (2 : 3)
 * photos fill the 4 : 3 frame without cropping.
 */
export const artwork: {
  ganesha: ImageAsset;
  events: Record<EventArtKey, ImageAsset | ImageAsset[]>;
} = {
  ganesha: { src: 'images/decorations/ganesha.png', alt: 'Lord Ganesha', fit: 'contain' },
  events: {
    vinayak: { src: 'images/events/vinayak-sthapana.png', alt: 'Vinayak Sthapana illustration', fit: 'contain' },
    kalash: { src: 'images/events/kalash.png', alt: 'Kalash ceremony illustration', fit: 'contain' },
    /** A photograph: `fit: 'cover'` fills the frame, and the caricature steps aside. */
    carnival: {
      src: 'images/events/carnival.webp',
      alt: 'Monil and Steffi sitting back to back on a picnic blanket in a golden grass meadow',
      fit: 'cover',
      focus: '52% 60%',
    },
    mayra: { src: 'images/events/mayra.png', alt: 'Mayra ceremony illustration', fit: 'contain' },
    tilak: { src: 'images/events/tilak.png', alt: 'Tilak ceremony illustration', fit: 'contain' },
    sangeet: { src: 'images/events/sangeet.png', alt: 'Sangeet and reception illustration', fit: 'contain' },
    /** Two portrait photographs, side by side (both invitations' Barat cards). */
    barat: [
      {
        src: 'images/events/barat-hands.webp',
        alt: 'Monil and Steffi side by side, her hennaed hand resting on his arm and on his hand',
        fit: 'cover',
        focus: '50% 55%',
      },
      {
        src: 'images/events/barat-rings.webp',
        alt: 'Monil and Steffi smiling and showing their rings beside a white cake',
        fit: 'cover',
        focus: '50% 30%',
      },
    ],
  },
};

/* ─── Background music ───────────────────────────────────────────────────── */

export interface MusicTrack {
  /** Path relative to src/assets/. */
  src: string;
  title: string;
  credit: string;
  /** Playback volume, 0 – 1. */
  volume: number;
}

/**
 * Each invitation's song, keyed by side. Starts when a guest taps "Tap to Open
 * Invitation" and loops. AAC (M4A) at 80 kbps; see "Adding the music" in
 * README.md to re-compress a new file. The music control stays hidden until
 * the file exists.
 */
/** Cut from 0:21 to the end of Mangal Rang (about 4¼ minutes, 2.6 MB). */
const mangalRang: MusicTrack = {
  src: 'audio/mangal-rang.m4a',
  title: 'Mangal Rang',
  credit: 'Ramayana',
  volume: 0.55,
};

/** Every invitation plays the same song. */
export const music: Record<InvitationSideId, MusicTrack> = {
  groom: mangalRang,
  bride: mangalRang,
  reception: mangalRang,
  brideReception: mangalRang,
  brideWedding: mangalRang,
};
