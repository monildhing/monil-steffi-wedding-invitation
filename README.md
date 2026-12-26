# Monil & Steffi · Wedding Invitation

An interactive wedding invitation for **Monil Dhing & Steffi Khatol**, celebrating on
**23–24 January 2027** at Paradise Bliss, Udaipur.

It's designed first for phones, because most guests will open it from a WhatsApp
message. It opens with a golden envelope, then shows the Ganesha blessing, the couple
and their families, a live countdown, all seven celebrations, the venue map,
calendar files and an RSVP that saves to Google Sheets.

There are **five versions of the invitation**: the groom's at the site's main
address, the bride's at the same address plus `/bride/`, an invitation from
each family to the evening alone: the groom's **Sangeet & Reception** at
`/reception/` and the bride's **Sangeet** at `/bride-reception/`, and the
bride's family's invitation to the **Wedding** on 24 January alone at
`/bride-wedding/`.
Each has its own list of celebrations (see
[Groom's and bride's invitations](#grooms-and-brides-invitations)).

Built with Vite, React, TypeScript, Tailwind CSS and Framer Motion. There is no
database and no server to run: the site is static files, and RSVPs go to a Google
Sheet through a small Apps Script.

---

## Contents

1. [Quick start](#quick-start)
2. [Commands](#commands)
3. [Changing names, dates, events and text](#changing-names-dates-events-and-text)
4. [Groom's and bride's invitations](#grooms-and-brides-invitations)
5. [Photos, caricatures and artwork](#photos-caricatures-and-artwork)
6. [Adding the music](#adding-the-music)
7. [Google Sheets RSVP setup](#google-sheets-rsvp-setup)
8. [Environment variables](#environment-variables)
9. [Deployment](#deployment)
10. [Sharing on WhatsApp](#sharing-on-whatsapp)
11. [Calendar files](#calendar-files)
12. [Project structure](#project-structure)
13. [Decisions and assumptions](#decisions-and-assumptions)

---

## Quick start

You need **Node.js 20.19 or newer** (22 LTS recommended).

```bash
npm install
npm run dev
```

Open http://localhost:5173 for the groom's invitation,
http://localhost:5173/bride/ for the bride's, http://localhost:5173/reception/
for the groom's Sangeet & Reception, http://localhost:5173/bride-reception/
for the bride's Sangeet and http://localhost:5173/bride-wedding/ for the
bride's Wedding. To try it on your phone, connect it to the same Wi-Fi
and run `npm run dev -- --host`, then open the "Network" address it prints.

During development the RSVP form runs in **demo mode**. Responses are kept in your
browser only and a small note says so. Nothing is sent anywhere until you set
`VITE_RSVP_ENDPOINT` (see [Google Sheets RSVP setup](#google-sheets-rsvp-setup)).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server with live reload |
| `npm run build` | Type-check and build the production site into `dist/` |
| `npm run preview` | Serve the built `dist/` folder locally to check it |
| `npm test` | Run the tests (calendar files, IST times, RSVP validation) |
| `npm run typecheck` | Type-check only |
| `npm run optimize-images` | Resize and compress photos for phones (originals are kept) |
| `npm run optimize-video -- <clip>` | Shrink a camera clip for the Sangeet card (needs ffmpeg) |

## Changing names, dates, events and text

Every wedding detail lives in **[`src/config/wedding.ts`](src/config/wedding.ts)**.
Components never hard-code wedding details, so this is the only file you edit:

- `couple`: names
- `families`: the groom's and bride's family lines
- `venues`: Paradise Bliss and Yois Hotel, with their Google Maps links
- `wedding`: dates label, countdown target (`2027-01-23T09:15:00+05:30`) and when
  the "thank you" message replaces the countdown
- `events`: the groom's seven celebrations on six cards, in order. Each has a
  title, date, time, description, venue and colour theme. Vinayak Sthapana and
  Kalash share the first card: its `rituals` list gives each one's own time
  (shown on the card) and its own calendar entry.
- `brideEvents`: the bride's seven celebrations, in the same format
- `receptionEvents` and `brideReceptionEvents`: just the groom's Sangeet &
  Reception card and just the bride's Sangeet card, for the evening-only
  invitations
- `brideWeddingEvents`: just the bride's Barat Aagman card, titled "Wedding",
  for the bride's Wedding invitation
- `invitationSides`: what differs between the invitations: which list of
  celebrations, the dates, and the RSVP page (see below)
- `copy`: every heading and sentence on the site, including the share message
- `rsvpSettings`: maximum guests per RSVP and text-length limits

All times are India Standard Time (`Asia/Kolkata`), so guests see the same
times wherever they are. The calendar files rebuild themselves from this file.

## Groom's and bride's invitations

The same site holds both invitations. Send each family its own link:

| Invitation | Link | Celebrations | RSVP page |
| --- | --- | --- | --- |
| Groom's (sent by Monil's family) | `https://your-site/` | `events` | `invitationSides.groom.rsvpCard` |
| Bride's (sent by Steffi's family) | `https://your-site/bride/` | `brideEvents` | `invitationSides.bride.rsvpCard` |
| Sangeet & Reception only (sent by Monil's family) | `https://your-site/reception/` | `receptionEvents` | the groom's |
| Sangeet only (sent by Steffi's family) | `https://your-site/bride-reception/` | `brideReceptionEvents` | the bride's |
| Wedding only, 24 January (sent by Steffi's family) | `https://your-site/bride-wedding/` | `brideWeddingEvents` | the bride's |

Everything else is shared: the envelope, couple, families, photos, countdown,
venue and closing. Within each invitation, the celebrations, the
**Save the Date** list, the calendar file, the share link and the RSVP all
follow the version the guest opened. The groom's invitation also shows the Barat
departure from Yois Hotel. The bride's welcomes the Barat at Paradise Bliss
instead.

**The Sangeet & Reception invitation** is for guests invited to that evening
only. It is the groom's invitation with every other celebration left out: the
same families, photos, RSVP page and sign-off (it copies
`familyInvitations.groom`, so a change there shows on both). Its own settings
are in `invitationSides.reception`: the invitation line ("invite you to join us
for the Sangeet & Reception of"), the line above the card, and `dates`, so the
envelope, footer and link preview say **23 January 2027** and the countdown runs
to 7:00 PM. The Sangeet & Reception card itself is the one in `events`.

**The bride's Sangeet invitation** does the same for the bride's family: it is
the bride's invitation (Steffi first, the formal opening, her families, photos,
RSVP page with its contacts, and "With Love, Khatol Family") with only her
Sangeet card, exactly as in `brideEvents`, at 7:15 PM. Its settings are in
`invitationSides.brideReception`, and it copies `familyInvitations.bride`.

**The bride's Wedding invitation** is for guests invited to the wedding on
24 January only. It is the bride's invitation (Steffi first, the formal
opening, her families, the couple's portrait, RSVP page with its contacts, and
"With Love, Khatol Family") without the "Moments" gallery and with only her
Barat Aagman card, renamed **Wedding**, at 11:15 AM with lunch. The card's
time, words and artwork come from `brideEvents`, so a change there shows on
both; only its title differs. Its settings are in `invitationSides.brideWedding`:
the line above the card and `dates`, so the envelope, footer and link preview
say **24 January 2027** and the countdown runs to 11:15 AM.

Each version needs its own one-word folder (`bride/`, `reception/`,
`bride-reception/`, `bride-wedding/`): the page works out its version from the last folder in the
address, so `bride/reception/` would open the groom's Sangeet & Reception.

**The RSVP page** comes after the RSVP form and is set like the last page of a
printed card. It has three parts:

- **R.S.V.P.**: `names`
- **With love and blessings of**: `blessings`, each with an optional
  `relation` (e.g. "Nanihal") and `place`
- **For any queries**: `contacts`, each with **Call** and **WhatsApp** buttons.
  Write numbers as you want them shown, e.g. `99288 00354`. The `+91` is added
  automatically for 10-digit numbers.

An invitation whose `rsvpCard` is `null` simply doesn't show the RSVP page. The
groom's is `null` until his family's details are added.

How it works: the build writes `dist/index.html` (groom's),
`dist/bride/index.html` (bride's), `dist/reception/index.html` (groom's Sangeet
& Reception), `dist/bride-reception/index.html` (bride's Sangeet) and
`dist/bride-wedding/index.html` (bride's Wedding). All run the same app, and the page marks which invitation it is.
Because they are real files, every host serves them and WhatsApp shows a
preview for each link.

## Photos, caricatures and artwork

Put files in `src/assets/` using the names listed in
**[`src/assets/README.md`](src/assets/README.md)**. The site finds them by itself.
Until a file exists, a styled placeholder appears in its place, so nothing looks
broken. In development, each placeholder also shows a small label with the file it
is waiting for.

| Folder | What goes there |
| --- | --- |
| `images/couple/` | `couple.jpg` for the couple section, `couple-closing.jpg` for the ending |
| `images/gallery/` | Photos for the "Our Story in Frames" gallery, listed in `gallery` in `src/config/assets.ts` |
| `video/sangeet.mp4` | The dance clip shown on the Sangeet card (see below) |
| `images/events/venue.jpg` | A landscape photo of the venue |
| `images/caricatures/` | `couple`, `carnival`, `mayra`, `sangeet`, `barat`, `closing`. Transparent PNG/WebP works best. |
| `images/decorations/ganesha.png` | Optional. Replaces the drawn Ganesha. |
| `images/events/<event>.png` | Optional. Replaces an event's drawn artwork. |

- **Any image format works.** `couple.webp` or `couple.png` is picked up in place
  of `couple.jpg`.
- **To keep faces in frame**, set `focus` for each photo in
  [`src/config/assets.ts`](src/config/assets.ts), for example `focus: '50% 22%'`.
  A smaller second number keeps more of the top of the photo visible. To show
  a photo without any cropping, set `fit: 'contain'`.
- **Captions and alt text** are set in the same file.
- **Celebration cards** look like pages of a printed invitation: each event's
  scene (or its photos or video, in arched gold frames) stands under a palace
  arch with a marigold garland and roses, and its details are centred below. To
  give one event the plain card instead, add `design: 'standard'` to it in
  [`src/config/wedding.ts`](src/config/wedding.ts).
- **After adding photos, run `npm run optimize-images`.** Phone photos are often
  5–10 MB, and guests will be on mobile data. The script resizes them (1800 px
  for photos, 1400 px for artwork), fixes rotation, strips location data and
  keeps the untouched originals in `image-originals/`. It also makes the small
  grid versions of gallery photos. The build also warns you about any image
  over 700 KB.
- **Keep full-size originals out of `public/` and `src/`.** Everything in
  `public/` is copied into the site as it is, so a camera photo or video there
  would be downloaded by guests. `image-originals/` is the place for them; it is
  never published.

### Gallery

The "Our Story in Frames" section shows the photos listed in `gallery` in
[`src/config/assets.ts`](src/config/assets.ts), in that order, in a two-column
grid. Each one has a `size`: `wide` (both columns, for landscape photos),
`tall` (one column, two rows, for portrait photos) or `small` (one column, one
row, for landscape photos). Two `small` photos stack beside one `tall` one.
Guests tap a photo to see it full screen and swipe between them. The grid loads
small versions from `images/gallery/thumbs/`; the full photo loads only when
tapped. After adding a photo, run `npm run optimize-images` to make its small
version. The two evening-only invitations (`/reception/` and `/bride-reception/`)
leave the gallery out, and show the mehndi prayer photo under the couple's
names instead of their portrait. The bride's Wedding invitation
(`/bride-wedding/`) leaves the gallery out too, but keeps the portrait: set `gallery` and `couplePhoto` in
`invitationSides` in [`src/config/wedding.ts`](src/config/wedding.ts) to change
that.

### Sangeet video

The Sangeet card shows a short clip in place of its illustration. It plays
silently on a loop while it is on screen; it has no sound, so the background
music plays on. Nothing downloads until a guest scrolls to it. With Data Saver
or reduced motion turned on, it waits for a tap instead.

Camera clips are far too big to send as they are (the original is 600 MB for
22 seconds), so shrink it first. You need ffmpeg once:

```bash
sudo apt install ffmpeg        # macOS: brew install ffmpeg
npm run optimize-video -- image-originals/069A0033.MP4 sangeet
```

This writes `src/assets/video/sangeet.mp4` (720p, a few MB) and
`sangeet-poster.jpg`. The card picks them up by itself; until then it shows the
illustration. The clip and its label are set in `eventVideos` in
[`src/config/assets.ts`](src/config/assets.ts), keyed by event id, so any other
event can have one too.

## Adding the music

The music player stays hidden until a music file exists, so there is never a
button that does nothing.

Both invitations play the same song: **Mangal Rang** (Ramayana), from 0:21 to
the end, saved as `src/assets/audio/mangal-rang.m4a`: AAC at 80 kbps, about
2.6 MB for 4¼ minutes. It fades out over the last 2 seconds so the loop back to
0:21 is smooth.

The original audio, taken from the YouTube video, is kept unpublished as
`image-originals/Ramayana - Mangal Rang.webm`.

To replace or re-compress it, use [ffmpeg](https://ffmpeg.org/). `-ss` (before
`-i`) is where the song starts; the fade-out starts 2 seconds before the cut
ends. It also drops the cover art and tags and puts the playback data first, so
it starts before it has fully downloaded. This is how the song was cut:

```bash
ffmpeg -ss 0:21 -i "image-originals/Ramayana - Mangal Rang.webm" \
  -map 0:a -map_metadata -1 -af "afade=t=in:d=0.3,afade=t=out:st=249.9:d=2" \
  -c:a aac -b:a 80k -ac 2 -movflags +faststart src/assets/audio/mangal-rang.m4a
```

To get the audio of a YouTube video, [yt-dlp](https://github.com/yt-dlp/yt-dlp)
saves just the sound track:

```bash
yt-dlp -f bestaudio -o "image-originals/<name>.%(ext)s" "<YouTube link>"
```

Keep it **under 4 MB**, and keep music out of `public/`: everything there is
published as it is.

How it behaves:

- The music starts only after a guest taps **Tap to Open Invitation**, and fades in gently.
- A floating control at the bottom of the screen plays, pauses and mutes it.
- If a guest mutes it, it stays muted for the rest of that visit.
- It pauses when the guest switches to another app and resumes when they come back.

To use a different song, change `mangalRang` in
[`src/config/assets.ts`](src/config/assets.ts) (file, title, credit and volume).
To give each invitation its own song again, set `music.groom` and `music.bride`
to separate tracks there.

## Google Sheets RSVP setup

RSVPs are added as rows to a Google Sheet that you own, with these columns:

| Timestamp | Guest Name | Attendance | Number of Guests | Message | Invited By |
| --- | --- | --- | --- | --- | --- |

**Invited By** shows which link the guest replied from: "Groom's Family",
"Bride's Family", "Groom's Family · Sangeet & Reception",
"Bride's Family · Sangeet" or "Bride's Family · Wedding". All invitations
share one sheet, so each family can filter by this column.

No passwords or keys are stored in the website. The web address of the script
is public by design. All it can do is add a row; it can't read or return
responses.

### 1. Create the sheet and script

1. Create a new Google Sheet, for example "Monil & Steffi RSVPs".
2. Open **Extensions → Apps Script**.
3. Delete the sample code and paste in everything from
   [`google-apps-script/Code.gs`](google-apps-script/Code.gs). Save.
4. In the toolbar, choose the **`setup`** function and click **Run**. This sets
   the sheet's time zone to India and creates an **RSVPs** tab with formatted headers.
5. Google asks for permission the first time. Choose your account, then
   **Advanced → Go to (project name)**, then **Allow**. The "unverified app"
   warning is normal for your own scripts.

### 2. Publish it as a web app

1. Click **Deploy → New deployment**, then the gear icon → **Web app**.
2. Set **Execute as: Me** and **Who has access: Anyone**. It must be "Anyone",
   not "Anyone with a Google account", or guests without a Google login can't RSVP.
3. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.
4. To check it works, open that URL in a browser. You should see
   `{"result":"ok","message":"Monil & Steffi RSVP endpoint is running."}`.

### 3. Connect the website

For local testing, create a file named `.env.local` in the project folder:

```bash
VITE_RSVP_ENDPOINT=https://script.google.com/macros/s/XXXXXXXX/exec
```

Restart `npm run dev`. The demo note disappears and RSVPs go to your sheet.
For the live site, add the same variable in your hosting dashboard (see
[Deployment](#deployment)), then rebuild.

### Updating the script later

If you edit `Code.gs`, go to **Deploy → Manage deployments**, click the pencil
icon on your deployment, choose **Version: New version**, then **Deploy**. The
URL stays the same. Choosing "New deployment" instead creates a *new* URL.

If you set up the sheet with an earlier version of `Code.gs` (without
**Invited By**), paste in the new file and deploy a new version as above. The
missing header is added to your sheet with the next RSVP.

To allow more than 10 guests per RSVP, change it in both places:
`rsvpSettings.maxGuests` in `src/config/wedding.ts` and `LIMITS.guests` in `Code.gs`.

### Built-in protection

- A hidden field catches spam bots. Their submissions are thrown away quietly.
- Text that starts with `=`, `+`, `-` or `@` is stored as plain text, so it can't run as a spreadsheet formula.
- Names and messages are trimmed and length-limited on both the website and the script.
- A lock makes sure two guests submitting at the same moment both get saved.

### If something goes wrong

| What you see | Fix |
| --- | --- |
| "Online RSVP is not available just yet" | The live site was built without `VITE_RSVP_ENDPOINT`. Set it and rebuild. |
| "We could not reach the RSVP service" | Check that `VITE_RSVP_ENDPOINT` is the full `/exec` URL and that the deployment still exists |
| Guests are asked to sign in to Google | The deployment's access must be **Anyone** |
| Rows don't appear after editing the script | Deploy a **New version** of the existing deployment (see above) |
| Live site still shows the demo note | `VITE_RSVP_DEMO` is `true`, or `VITE_RSVP_ENDPOINT` wasn't set when it was built |

## Environment variables

Copy [`.env.example`](.env.example) to `.env.local` for your computer, and set
the same values in your hosting provider for the live site. These are read when
the site is **built**, so rebuild after changing them.

| Variable | Needed for | Example |
| --- | --- | --- |
| `VITE_RSVP_ENDPOINT` | Saving RSVPs to Google Sheets | `https://script.google.com/macros/s/…/exec` |
| `VITE_SITE_URL` | WhatsApp link previews and calendar links | `https://monil-weds-steffi.netlify.app` |
| `VITE_RSVP_DEMO` | Optional. `true` keeps RSVPs in the browser, for a preview link | `false` |
| `VITE_BASE_PATH` | Only when hosting in a sub-folder (GitHub Pages) | `/wedding-invite/` |

If the live site is built without an endpoint and without demo mode, the form
shows a friendly error instead of pretending the RSVP was saved.

## Deployment

The build creates a static `dist/` folder that can be hosted anywhere. Before you
share the link, set `VITE_SITE_URL` to the final address so WhatsApp can show the
preview image.

### Netlify (recommended)

1. Push the project to GitHub, GitLab or Bitbucket.
2. In Netlify, click **Add new site → Import an existing project** and pick the repository.
   [`netlify.toml`](netlify.toml) already sets the build command, output folder
   and the right file type for the calendar files.
3. Under **Site configuration → Environment variables**, add `VITE_RSVP_ENDPOINT`
   and `VITE_SITE_URL`.
4. Deploy. If you rename the site, update `VITE_SITE_URL` and redeploy.

Without Git, you can build on your computer instead. Put the variables in
`.env.production.local`, run `npm run build`, and drag the `dist/` folder onto
Netlify's **Deploys** page.

### Vercel

Import the repository, keep the detected **Vite** settings, add the two
environment variables, and deploy. [`vercel.json`](vercel.json) sets the
calendar file type.

### GitHub Pages

The live site is at <https://monildhing.github.io/monil-steffi-wedding-invitation/>
(the bride's invitation at `…/bride/`, the groom's Sangeet & Reception at
`…/reception/`, the bride's Sangeet at `…/bride-reception/` and the bride's
Wedding at `…/bride-wedding/`).
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) tests, builds and
publishes it on every push to `main`. It sets `VITE_BASE_PATH` and `VITE_SITE_URL`
from the Pages settings, so they also follow a custom domain.

One-time setup on GitHub:

1. The repository must be **public**, unless the account has GitHub Pro.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. To save RSVPs, add `VITE_RSVP_ENDPOINT` under **Settings → Secrets and
   variables → Actions → Variables**, then re-run the workflow from the
   **Actions** tab (**Deploy to GitHub Pages → Run workflow**).

Pushing a change to the workflow file needs a token with the **Workflows**
permission.

### After deploying

- Open **all five** links (`/`, `/bride/`, `/reception/`, `/bride-reception/` and `/bride-wedding/`) on a phone, both from WhatsApp and in a
  normal browser. Tap through the envelope, add the events to your calendar,
  and send a test RSVP from each. Check that the **Invited By** column says the
  right family, then delete the test rows.
- Search engines are asked not to list the site (`noindex` in
  [`index.html`](index.html)), so only people with the link will find it.

## Sharing on WhatsApp

- The **Share** icon in the header opens the phone's share sheet. Where that
  isn't available, the link is copied instead and a message confirms it.
- The link preview uses [`public/og-image.jpg`](public/og-image.jpg)
  (1200 × 630, about 90 KB). To use your own, replace that file with a 1200 × 630
  JPEG **under 300 KB**, because WhatsApp drops larger preview images. Keep the
  important parts in the middle, since WhatsApp sometimes crops it to a square.
- WhatsApp caches previews. If you change the image after sharing the link,
  share it with a small addition such as `?v=2` to show the new preview.
- The share message itself is `copy.share` in `src/config/wedding.ts`.

## Calendar files

`npm run build` writes ready-made `.ics` files for each invitation: the groom's in
`dist/calendar/`, the bride's in `dist/calendar/bride/`, the evening-only
ones in `dist/calendar/reception/` and `dist/calendar/bride-reception/`, and the
bride's Wedding one in `dist/calendar/bride-wedding/`. Each has one file with all its events
and one for each event. They're created from `src/config/wedding.ts`.
The site shows a single **Add All Events to Calendar** button, in the Save the Date
section, which opens the all-events file. On iPhone it opens the "Add to Calendar"
screen. On Android and computers it opens in the default calendar app.

- Events have **start times only**, in Asia/Kolkata time. No end times are
  invented.
- The groom's Barat entry starts at Yois Hotel and names Paradise Bliss as the ceremony venue.
- Each entry includes the venue, a map link and a link back to its own invitation.
- The bride's entries have their own IDs, so a guest who adds both calendars
  doesn't have one entry replace another.

## Project structure

```
src/
  config/
    wedding.ts        ← names, families, venues, both invitations' events, RSVP pages, all text
    side.ts           ← which invitation this page is (groom's or bride's)
    assets.ts         ← photos, caricatures, artwork overrides, music
    env.ts            ← reads the VITE_* variables
  components/         ← one file per section (envelope, events, RSVP, RSVP page, …)
    art/              ← hand-drawn SVG illustrations, ornaments and monogram
    ui/               ← shared pieces (photo frames, caricatures, reveals)
  services/
    calendar.ts       ← builds the .ics files and Google Calendar links
    rsvp.ts           ← validation and sending to Apps Script (or demo mode)
    share.ts          ← share sheet, copy link, WhatsApp
  assets/             ← your photos, caricatures and music go here
google-apps-script/
  Code.gs             ← paste into Apps Script (RSVP → Google Sheets)
public/               ← share image and icons, copied as-is
scripts/
  optimize-images.mjs ← npm run optimize-images
  optimize-video.mjs  ← npm run optimize-video -- <clip>
```

## Decisions and assumptions

- **Venues:** every celebration on both invitations is at Paradise Bliss. On the
  groom's invitation the Barat on 24 January starts from Yois Hotel. To move an
  event, change its `venueId` in `src/config/wedding.ts`.
- **Bride's celebrations:** the descriptions were written for this site and are
  kept general about the rituals. Each event reuses one of the seven drawn
  scenes: Ganesha for Sava Haath Kaam / Tani Toran, the kalash scene for
  Jhol / Mama Chuda, and the matching scene for the rest. Edit the `description`
  or `art` in `brideEvents` to change them.
- **Ceremony timings:** only the listed start times are shown. No times are given
  for the varmala or pheras, and no event has an end time.
- **Countdown:** counts down to 23 January 2027, 9:15 AM IST, the first
  celebration on both invitations.
  During the celebrations it shows a celebration message, and from
  25 January it shows a thank-you.
- **Artwork:** the Ganesha, event scenes, monogram and ornaments are original
  line-art illustrations made for this invitation, in a traditional rather than
  cartoon style. Each can be replaced by commissioned artwork through
  `src/config/assets.ts`.
- **Guests per RSVP:** between 1 and 10 when accepting, and recorded as 0 when declining.
- **Accessibility and comfort:** guests who turn on "reduce motion" on their
  phone get a calm version without falling petals, parallax or flap animation.
  Buttons and form fields have visible keyboard focus and screen-reader labels.
- **Fonts:** Cormorant Garamond, Cinzel, Poppins and Great Vibes load from Google
  Fonts. The Devanagari invocation loads only the few characters it needs.
