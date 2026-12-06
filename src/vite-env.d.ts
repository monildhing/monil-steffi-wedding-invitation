/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Google Apps Script web-app URL (ends with /exec). */
  readonly VITE_RSVP_ENDPOINT?: string;
  /** "true" stores RSVPs in the browser only (previews / testing). */
  readonly VITE_RSVP_DEMO?: string;
  /** Public URL of the invitation, used for sharing and link previews. */
  readonly VITE_SITE_URL?: string;
  /** Sub-folder to serve from, e.g. "/wedding/" for GitHub Pages project sites. */
  readonly VITE_BASE_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
