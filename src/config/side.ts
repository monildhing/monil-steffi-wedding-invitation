/**
 * Which invitation this page is — the groom's or the bride's.
 *
 * The build writes one page per side (index.html and bride/index.html, see
 * vite.config.ts) and marks each with <html data-side="…">. Components read
 * `activeSide` for anything that differs between the two: the celebrations,
 * the RSVP page, calendar files and the link guests share.
 *
 * Browser-only: the build and calendar code use `invitationSides` directly.
 */
import { coupleNames, invitationSides, type InvitationSide, type InvitationSideId } from './wedding';

function isSideId(value: string | undefined): value is InvitationSideId {
  // (Object.hasOwn would break older iPhones, so the long form is used.)
  return value !== undefined && Object.prototype.hasOwnProperty.call(invitationSides, value);
}

/** "/bride", "/bride/" or "/wedding/bride/index.html" → "bride". */
function sideFromPath(pathname: string): InvitationSideId | undefined {
  const last = pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '').split('/').pop();
  return Object.values(invitationSides).find((side) => side.path !== '' && side.path === `${last}/`)?.id;
}

function pageSide(): InvitationSideId {
  if (typeof document === 'undefined') return 'groom';
  // The address wins, for hosts that answer /bride with the main page instead of bride/index.html.
  const fromPath = sideFromPath(window.location.pathname);
  if (fromPath) return fromPath;
  const marked = document.documentElement.dataset.side;
  return isSideId(marked) ? marked : 'groom';
}

export const activeSide: InvitationSide = invitationSides[pageSide()];

/** "Monil & Steffi", or "Steffi & Monil" on the bride's invitation. */
export const activeCoupleNames = coupleNames(activeSide);
