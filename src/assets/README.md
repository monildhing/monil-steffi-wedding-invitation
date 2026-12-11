# Photos, caricatures, artwork and music

Drop files into these folders using the names below. The site picks them up
automatically. Until a file exists, a styled placeholder is shown, so nothing
looks broken. Paths, captions and crop focus are set in
[`src/config/assets.ts`](../config/assets.ts).

The extension doesn't matter: `couple.webp` or `couple.png` works in place of `couple.jpg`.

| File | Shown in | Best shape |
| --- | --- | --- |
| `images/couple/couple.jpg` | Couple section, centre | Portrait ≈ 4 : 5 |
| `images/couple/couple-closing.jpg` | Closing "With Love" section | Portrait ≈ 4 : 5 |
| `images/family/families.webp` | Very end of the bride's invitation, after the couple's sign-off, signed "With Love, Khatol & Dhing Family" (`familiesSignoff` in config/wedding.ts) | Landscape 3 : 2, shown uncropped |
| `images/gallery/*.webp` | "Our Story in Frames" gallery (listed in `gallery` in `config/assets.ts`) | Any; set `size` to `wide`, `tall` or `small` |
| `video/sangeet.mp4` + `video/sangeet-poster.jpg` | Sangeet card, in place of its illustration | Made by `npm run optimize-video` |
| `images/events/venue.jpg` | Venue section | Landscape ≈ 16 : 10 |
| `images/events/carnival.webp` | Carnival card (both invitations), in place of its illustration; its caricature steps aside | Landscape photo ≈ 3 : 2, `fit: 'cover'` in config/assets.ts |
| `images/events/barat-hands.webp`, `images/events/barat-rings.webp` | Barat card (both invitations), side by side in place of its illustration; its caricature steps aside | Two portrait photos ≈ 2 : 3, listed together under `barat` in config/assets.ts |
| `images/caricatures/couple.svg` | Couple section medallion | Drawn by `node scripts/draw-caricatures.mjs`; or use a transparent PNG / WebP |
| `images/caricatures/carnival.svg` | Carnival card | Drawn by `node scripts/draw-caricatures.mjs`; or use a transparent PNG / WebP |
| `images/caricatures/mayra.svg` | Mayra card | Drawn by `node scripts/draw-caricatures.mjs`; or use a transparent PNG / WebP |
| `images/caricatures/sangeet.svg` | Sangeet & Reception card | Drawn by `node scripts/draw-caricatures.mjs`; or use a transparent PNG / WebP |
| `images/caricatures/barat.svg` | Barat card | Drawn by `node scripts/draw-caricatures.mjs`; or use a transparent PNG / WebP |
| `images/caricatures/closing.svg` | Closing section | Drawn by `node scripts/draw-caricatures.mjs`; or use a transparent PNG / WebP |
| `images/decorations/ganesha.png` | *Optional.* Replaces the drawn Ganesha | Square, transparent |
| `images/events/<event>.png` | *Optional.* Replaces an event's drawn artwork (`vinayak-sthapana`, `kalash`, `carnival`, `mayra`, `tilak`, `sangeet`, `barat`) | 4 : 3, transparent |
| `audio/jashn-e-bahaaraa.m4a` | Background music on the groom's invitation, starts on "Tap to Open Invitation" | M4A (AAC, 80 kbps) or MP3, under 4 MB |
| `audio/hey-ram.m4a` | Background music on the bride's invitation (from 8:34 of the Ram Anthem) | M4A (AAC, 80 kbps) or MP3, under 4 MB |

## Keep it light for phones

Most guests will open the invitation on mobile data inside WhatsApp. After adding
photos, run:

```bash
npm run optimize-images
```

It resizes and compresses everything in `images/` in place, keeps the
untouched originals in `image-originals/`, and makes the small grid versions of
gallery photos in `images/gallery/thumbs/`.

For a video, shrink the camera clip with ffmpeg installed:

```bash
npm run optimize-video -- image-originals/069A0033.MP4 sangeet
```

Never put full-size photos or videos in `public/`: everything there is
published as it is.

## Faces getting cropped?

Each photo in `src/config/assets.ts` has a `focus` value, for example
`focus: '50% 22%'`. A lower second number keeps more of the top of the photo in
view. To show a photo uncropped, set `fit: 'contain'`.
