import { describe, expect, it } from 'vitest';
import { events, scheduleOf, wedding } from '../config/wedding';
import { eventStart, formatLongDate, formatTime, getCountdown, getPhase, istDate } from './time';

describe('IST formatting', () => {
  it('formats event times in India Standard Time', () => {
    expect(scheduleOf(events).map((e) => formatTime(eventStart(e)))).toEqual([
      '9:15 AM',
      '10:00 AM',
      '11:15 AM',
      '3:15 PM',
      '6:15 PM',
      '7:00 PM',
      '10:15 AM',
    ]);
  });

  it('formats the wedding dates with the correct weekdays', () => {
    expect(formatLongDate(istDate('2027-01-23'))).toBe('Saturday, 23 January 2027');
    expect(formatLongDate(istDate('2027-01-24'))).toBe('Sunday, 24 January 2027');
  });

  it('targets 23 January 2027, 9:15 AM IST (03:45 UTC)', () => {
    expect(new Date(wedding.countdownTarget).toISOString()).toBe('2027-01-23T03:45:00.000Z');
  });
});

describe('countdown', () => {
  const target = Date.parse(wedding.countdownTarget);

  it('splits the remaining time into days, hours, minutes and seconds', () => {
    const now = target - (2 * 86_400 + 3 * 3_600 + 4 * 60 + 5) * 1000;
    expect(getCountdown(target, now)).toEqual({ days: 2, hours: 3, minutes: 4, seconds: 5 });
  });

  it('never goes negative once the moment has passed', () => {
    expect(getCountdown(target, target + 60_000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it('switches phases at the start and end of the celebrations', () => {
    const end = Date.parse(wedding.celebrationsEnd);
    expect(getPhase(target - 1, target, end)).toBe('before');
    expect(getPhase(target, target, end)).toBe('during');
    expect(getPhase(end, target, end)).toBe('after');
  });
});
