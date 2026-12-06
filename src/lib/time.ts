import { IST_OFFSET, TIME_ZONE, type WeddingEvent } from '../config/wedding.ts';

/** Absolute start instant of an event (its date/time are IST wall-clock values). */
export function eventStart(event: Pick<WeddingEvent, 'date' | 'time'>): Date {
  return new Date(`${event.date}T${event.time}:00${IST_OFFSET}`);
}

/** Noon IST on a calendar date — safe for weekday/month formatting. */
export function istDate(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00${IST_OFFSET}`);
}

function parts(date: Date, options: Intl.DateTimeFormatOptions) {
  const out: Record<string, string> = {};
  for (const p of new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, ...options }).formatToParts(date)) {
    out[p.type] = p.value;
  }
  return out;
}

/** "Saturday, 23 January 2027" */
export function formatLongDate(date: Date): string {
  const p = parts(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return `${p.weekday}, ${p.day} ${p.month} ${p.year}`;
}

/** "Saturday" */
export function formatWeekday(date: Date): string {
  return parts(date, { weekday: 'long' }).weekday;
}

/** "23 January 2027" */
export function formatDayMonthYear(date: Date): string {
  const p = parts(date, { day: 'numeric', month: 'long', year: 'numeric' });
  return `${p.day} ${p.month} ${p.year}`;
}

/** "9:15 AM" */
export function formatTime(date: Date): string {
  const p = parts(date, { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${p.hour}:${p.minute} ${(p.dayPeriod ?? '').toUpperCase()}`.trim();
}

/* ─── Countdown ──────────────────────────────────────────────────────────── */

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export type CelebrationPhase = 'before' | 'during' | 'after';

/** Time remaining until `target`, never negative. */
export function getCountdown(target: number, now: number): CountdownParts {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3_600),
    minutes: Math.floor((total % 3_600) / 60),
    seconds: total % 60,
  };
}

export function getPhase(now: number, start: number, end: number): CelebrationPhase {
  if (now < start) return 'before';
  if (now < end) return 'during';
  return 'after';
}
