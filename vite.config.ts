import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { couple, datesOf, invitationSides, wedding, type InvitationSide } from './src/config/wedding.ts';
import { CALENDAR_DIR, calendarFiles } from './src/services/calendar.ts';

/**
 * Writes the wedding calendar (.ics) files at build time — for each invitation,
 * one for all its events and one per event (the bride's in calendar/bride/,
 * the single-celebration ones in calendar/reception/, calendar/bride-reception/
 * and calendar/bride-wedding/) —
 * and serves the same files from memory during `vite dev`.
 * Static files open far more reliably on phones and inside WhatsApp's in-app
 * browser than files generated on the fly in JavaScript.
 */
function weddingCalendarFiles(siteUrl: string): Plugin {
  const build = () => calendarFiles({ siteUrl: siteUrl || undefined });
  return {
    name: 'wedding-calendar-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const match = req.url?.match(new RegExp(`/${CALENDAR_DIR}/((?:[\\w-]+/)?[\\w-]+\\.ics)(?:\\?.*)?$`));
        const file = match && build().find((f) => f.fileName === match[1]);
        if (!file) return next();
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        res.setHeader('Content-Disposition', `inline; filename="${file.fileName.split('/').pop()}"`);
        res.end(file.content);
      });
    },
    generateBundle() {
      for (const file of build()) {
        this.emitFile({ type: 'asset', fileName: `${CALENDAR_DIR}/${file.fileName}`, source: file.content });
      }
    },
  };
}

/**
 * One page per invitation: index.html is the groom's, bride/index.html the
 * bride's, reception/index.html the groom's Sangeet & Reception,
 * bride-reception/index.html the bride's Sangeet and bride-wedding/index.html
 * the bride's Wedding. All run the same
 * app; <html data-side> tells it which invitation it is (src/config/side.ts). They are real files rather than a redirect, so
 * every host serves them and WhatsApp's link preview reads the right page.
 *
 * Also fills the social-preview tags. WhatsApp and other apps need absolute
 * URLs for og:image, so VITE_SITE_URL should be set for production.
 */
function invitationPages(siteUrl: string, base: string, isBuild: boolean): Plugin {
  const sides = Object.values(invitationSides);
  const root = siteUrl ? `${siteUrl}/` : base;

  /** index.html names Monil first; a side that puts Steffi first (the bride's) gets its titles and preview reordered. */
  const reorderNames = (html: string, side: InvitationSide) => {
    if (side.order[0] === 'groom') return html;
    const { groom, bride } = couple;
    return html
      .replaceAll(`${groom.fullName} &amp; ${bride.fullName}`, `${bride.fullName} &amp; ${groom.fullName}`)
      .replaceAll(`${groom.firstName} &amp; ${bride.firstName}`, `${bride.firstName} &amp; ${groom.firstName}`);
  };

  /** index.html gives the whole wedding's dates ("23–24 January 2027"); a side with its own (a single-celebration one) gets them instead. */
  const sideDates = (html: string, side: InvitationSide) => {
    const { label } = datesOf(side);
    if (label === wedding.datesLabel) return html;
    return html.replaceAll(wedding.datesLabel, label).replaceAll(wedding.datesLabel.replace(' – ', '–'), label);
  };

  const render = (html: string, side: InvitationSide) => {
    const pageUrl = `${root}${side.path}`;
    return sideDates(reorderNames(html, side), side)
      .replace('data-side="groom"', `data-side="${side.id}"`)
      .replaceAll('__PAGE_URL__', pageUrl)
      .replaceAll('__SITE_URL__', root)
      .replace('<!--CANONICAL-->', siteUrl ? `<link rel="canonical" href="${pageUrl}" />` : '');
  };

  /** The side a dev-server URL asks for: /bride, /bride/ or /bride/index.html → the bride's. */
  const sideForUrl = (url: string) => {
    const path = url.split(/[?#]/)[0];
    return sides.find(
      (side) => side.path !== '' && [`${base}${side.path}`, `${base}${side.path.slice(0, -1)}`, `${base}${side.path}index.html`].includes(path),
    );
  };

  return {
    name: 'wedding-invitation-pages',
    // Runs after Vite has written index.html, so generateBundle can copy it.
    enforce: 'post',
    configureServer(server) {
      // In development, /bride/, /reception/, /bride-reception/ and /bride-wedding/ are the same index.html, prepared for that side.
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? '';
        if (!sideForUrl(url)) return next();
        try {
          const html = await server.transformIndexHtml(url, readFileSync(join(server.config.root, 'index.html'), 'utf8'));
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(html);
        } catch (error) {
          next(error);
        }
      });
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        // The build fills every page in generateBundle below.
        if (isBuild) return html;
        return render(html, sideForUrl(ctx.originalUrl ?? ctx.path) ?? invitationSides.groom);
      },
    },
    generateBundle(_options, bundle) {
      if (!siteUrl) {
        this.warn('VITE_SITE_URL is not set — link previews (WhatsApp/Open Graph) need an absolute image URL. See README → Deployment.');
      }
      const page = bundle['index.html'];
      if (!page || page.type !== 'asset') return this.error('index.html was not found in the build output.');
      const template = String(page.source);
      page.source = render(template, invitationSides.groom);
      for (const side of sides) {
        if (side.path) this.emitFile({ type: 'asset', fileName: `${side.path}index.html`, source: render(template, side) });
      }
    },
  };
}

/** Warns during the build when photos, audio or video are too heavy for phones on mobile data. */
function phoneFriendlyAssets(): Plugin {
  const limits = { image: 700 * 1024, audio: 6 * 1024 * 1024, video: 8 * 1024 * 1024 };
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  return {
    name: 'wedding-phone-friendly-assets',
    apply: 'build',
    buildStart() {
      for (const file of walk(join(process.cwd(), 'src', 'assets'))) {
        const size = statSync(file).size;
        const isAudio = /\.(mp3|m4a|aac|ogg|oga|wav)$/i.test(file);
        const isImage = /\.(jpe?g|png|webp|avif)$/i.test(file);
        const isVideo = /\.(mp4|webm|mov)$/i.test(file);
        if ((isImage && size > limits.image) || (isAudio && size > limits.audio) || (isVideo && size > limits.video)) {
          this.warn(
            `${file.replace(process.cwd() + '/', '')} is ${(size / 1024 / 1024).toFixed(1)} MB — heavy for guests on mobile data. ` +
              (isImage ? 'Run `npm run optimize-images`.' : isVideo ? 'Run `npm run optimize-video -- <clip>`.' : 'Consider a 128 kbps MP3.'),
          );
        }
      }
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = (env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '');
  const base = env.VITE_BASE_PATH || '/';

  return {
    base,
    plugins: [react(), tailwindcss(), weddingCalendarFiles(siteUrl), invitationPages(siteUrl, base, command === 'build'), phoneFriendlyAssets()],
    build: {
      target: 'es2020',
      cssCodeSplit: false,
      assetsInlineLimit: 4096,
    },
  };
});
