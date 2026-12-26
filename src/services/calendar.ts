/**
 * Calendar service — builds RFC 5545 iCalendar (.ics) files and Google Calendar
 * links from the wedding configuration.
 *
 * This module is pure (no browser APIs): the Vite build imports it to write
 * static files to /calendar/*.ics (groom's invitation),
 * /calendar/bride/*.ics (bride's), /calendar/reception/*.ics (groom's Sangeet &
 * Reception), /calendar/bride-reception/*.ics (bride's Sangeet) and
 * /calendar/bride-wedding/*.ics (bride's Wedding), which open reliably in mobile
 * browsers and in-app browsers such as WhatsApp's (blob downloads often don't).
 *
 * Events are published with a start time only. Per RFC 5545 §3.6.1 an event
 * with a DATE-TIME start and no DTEND/DURATION ends at its start time, so no
 * end time is invented.
 */
import {
  coupleNames,
  invitationSides,
  scheduleOf,
  venues,
  TIME_ZONE,
  type InvitationSide,
  type InvitationSideId,
  type WeddingEvent,
} from '../config/wedding.ts';
import { eventStart } from '../lib/time.ts';

export const CALENDAR_DIR = 'calendar';
export const ALL_EVENTS_FILE = 'monil-steffi-wedding.ics';
export const eventFileName = (event: Pick<WeddingEvent, 'id'>) => `${event.id}.ics`;

/** A side's calendar file, relative to CALENDAR_DIR: "x.ics" (groom) or "bride/x.ics". */
export const sideFileName = (side: Pick<InvitationSide, 'path'>, fileName: string) => `${side.path}${fileName}`;

/** The public page of one side's invitation, e.g. https://…/bride/ */
export const sidePageUrl = (siteUrl: string, side: Pick<InvitationSide, 'path'>) => `${siteUrl.replace(/\/+$/, '')}/${side.path}`;

const CRLF = '\r\n';
const PRODID = '-//Monil & Steffi//Wedding Invitation//EN';
const UID_DOMAIN = 'monil-steffi-wedding.invite';
/** "Monil & Steffi's Wedding", or "Steffi & Monil's Wedding" for the bride's invitation. */
const calendarName = (side: InvitationSideId) => `${coupleNames(invitationSides[side])}'s Wedding`;

export interface CalendarOptions {
  /** Creation timestamp written to DTSTAMP. Defaults to now. */
  dtstamp?: Date;
  /** Public invitation URL, added to each event when known. */
  siteUrl?: string;
  /**
   * Which invitation the events come from. Every invitation's UIDs but the
   * groom's carry a prefix so a guest who adds two calendars never
   * has one entry overwrite another.
   */
  side?: InvitationSideId;
}

/* ─── Low-level iCalendar helpers ────────────────────────────────────────── */

/** Escape a TEXT value (RFC 5545 §3.3.11). */
export function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

const encoder = new TextEncoder();

/** Fold a content line to at most 75 octets per physical line (RFC 5545 §3.1). */
export function foldLine(line: string): string {
  if (encoder.encode(line).length <= 75) return line;
  const chunks: string[] = [];
  let current = '';
  let bytes = 0;
  let limit = 75; // continuation lines start with a space, leaving 74 octets
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > limit) {
      chunks.push(current);
      current = char;
      bytes = size;
      limit = 74;
    } else {
      current += char;
      bytes += size;
    }
  }
  chunks.push(current);
  return chunks.join(`${CRLF} `);
}

/** 2027-01-23 + 09:15 → 20270123T091500 (local wall-clock time). */
export function localDateTime(event: Pick<WeddingEvent, 'date' | 'time'>): string {
  return `${event.date.replace(/-/g, '')}T${event.time.replace(':', '')}00`;
}

/** Date → 20270123T034500Z */
export function utcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/* ─── Event text ─────────────────────────────────────────────────────────── */

export function eventSummary(event: WeddingEvent, side: InvitationSideId = 'groom'): string {
  return `${event.title} · ${calendarName(side)}`;
}

export function eventLocation(event: WeddingEvent): string {
  return venues[event.startVenueId ?? event.venueId].address;
}

export function eventDescription(event: WeddingEvent, siteUrl?: string): string {
  const venue = venues[event.venueId];
  const lines = [event.description, ''];
  if (event.meal || event.note) lines.push([event.meal, event.note].filter(Boolean).join(' · '), '');
  if (event.startVenueId) {
    const start = venues[event.startVenueId];
    lines.push(`Starts from: ${start.name}, ${start.city}`, `Map: ${start.mapsUrl}`, '');
    lines.push(`Ceremony venue: ${venue.name}, ${venue.city}`, `Map: ${venue.mapsUrl}`);
  } else {
    lines.push(`Venue: ${venue.name}, ${venue.city}`, `Map: ${venue.mapsUrl}`);
  }
  if (siteUrl) lines.push('', `Invitation: ${siteUrl}`);
  return lines.join('\n');
}

/* ─── .ics builders ──────────────────────────────────────────────────────── */

const VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  `TZID:${TIME_ZONE}`,
  `X-LIC-LOCATION:${TIME_ZONE}`,
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0530',
  'TZOFFSETTO:+0530',
  'TZNAME:IST',
  'DTSTART:19700101T000000',
  'END:STANDARD',
  'END:VTIMEZONE',
];

function vevent(event: WeddingEvent, dtstamp: string, siteUrl?: string, side: InvitationSideId = 'groom'): string[] {
  const location = venues[event.startVenueId ?? event.venueId];
  // Groom UIDs keep their original form so already-added entries still update in place.
  const uidPrefix = side === 'groom' ? '' : `${side}-`;
  const lines = [
    'BEGIN:VEVENT',
    `UID:${uidPrefix}${event.id}-${event.date.replace(/-/g, '')}@${UID_DOMAIN}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;TZID=${TIME_ZONE}:${localDateTime(event)}`,
    `SUMMARY:${escapeText(eventSummary(event, side))}`,
    `DESCRIPTION:${escapeText(eventDescription(event, siteUrl))}`,
    `LOCATION:${escapeText(eventLocation(event))}`,
  ];
  if (location.coordinates) lines.push(`GEO:${location.coordinates.lat};${location.coordinates.lng}`);
  if (siteUrl) lines.push(`URL:${siteUrl}`);
  lines.push('STATUS:CONFIRMED', 'TRANSP:OPAQUE', 'END:VEVENT');
  return lines;
}

/**
 * Build a complete VCALENDAR document for one or more events. A card that
 * holds several rituals gives one entry for each, at its own time.
 */
export function buildCalendar(cards: WeddingEvent[], options: CalendarOptions = {}): string {
  const list = scheduleOf(cards);
  const dtstamp = utcStamp(options.dtstamp ?? new Date());
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:${PRODID}`, 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  if (list.length > 1) lines.push(`X-WR-CALNAME:${escapeText(calendarName(options.side ?? 'groom'))}`, `X-WR-TIMEZONE:${TIME_ZONE}`);
  lines.push(...VTIMEZONE);
  for (const event of list) lines.push(...vevent(event, dtstamp, options.siteUrl, options.side));
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join(CRLF) + CRLF;
}

export interface CalendarFile {
  /** Path relative to CALENDAR_DIR, e.g. "monil-steffi-wedding.ics" or "bride/sangeet.ics". */
  fileName: string;
  content: string;
}

/**
 * Every calendar file the site offers, for every invitation: all of a side's
 * events in one file, plus one file per event (a ritual that shares a card
 * still gets its own file). `siteUrl` is the site root; each side's events
 * link back to its own page.
 */
export function calendarFiles(options: CalendarOptions = {}): CalendarFile[] {
  return Object.values(invitationSides).flatMap((side) => {
    const sideOptions: CalendarOptions = {
      ...options,
      side: side.id,
      siteUrl: options.siteUrl ? sidePageUrl(options.siteUrl, side) : undefined,
    };
    return [
      { fileName: sideFileName(side, ALL_EVENTS_FILE), content: buildCalendar(side.events, sideOptions) },
      ...scheduleOf(side.events).map((event) => ({
        fileName: sideFileName(side, eventFileName(event)),
        content: buildCalendar([event], sideOptions),
      })),
    ];
  });
}

/* ─── Google Calendar ────────────────────────────────────────────────────── */

/** "Add to Google Calendar" link — the most reliable option on Android. Give it one entry of `scheduleOf`, not a card holding several rituals. */
export function googleCalendarUrl(event: WeddingEvent, siteUrl?: string, side: InvitationSideId = 'groom'): string {
  const start = utcStamp(eventStart(event));
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: eventSummary(event, side),
    // Start only: the same instant is used as the end so no end time is invented.
    dates: `${start}/${start}`,
    details: eventDescription(event, siteUrl),
    location: eventLocation(event),
    ctz: TIME_ZONE,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
