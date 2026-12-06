/**
 * Runtime configuration read from Vite environment variables (see .env.example).
 * Only variables prefixed with VITE_ are exposed to the browser — never put
 * secrets here. The Apps Script URL is public by design.
 */
import { activeSide } from './side';

const trimSlash = (value: string) => value.replace(/\/+$/, '');

/** Google Apps Script web-app URL that stores RSVPs in Google Sheets. */
export const RSVP_ENDPOINT = (import.meta.env.VITE_RSVP_ENDPOINT ?? '').trim();

/**
 * Demo mode stores RSVPs in this browser only. It is on automatically during
 * local development when no endpoint is configured, and can be forced with
 * VITE_RSVP_DEMO=true (e.g. for a preview deployment).
 */
export const RSVP_DEMO =
  import.meta.env.VITE_RSVP_DEMO === 'true' || (import.meta.env.DEV && RSVP_ENDPOINT === '');

/**
 * Full public URL where the invitation is served (including any sub-folder),
 * e.g. https://monil-weds-steffi.netlify.app
 */
export const SITE_URL = trimSlash((import.meta.env.VITE_SITE_URL ?? '').trim());

/** Base path the app is served from ("/" unless deployed to a sub-folder). */
export const BASE_URL = import.meta.env.BASE_URL;

/**
 * The link guests share: this side's page (…/ for the groom's invitation,
 * …/bride/ for the bride's), so a shared link keeps the same invitation.
 * Falls back to the current page without its hash.
 */
export function invitationUrl(): string {
  if (SITE_URL) return `${SITE_URL}/${activeSide.path}`;
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}`;
}
