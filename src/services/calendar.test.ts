import { describe, expect, it } from 'vitest';
import { brideEvents, brideReceptionEvents, brideWeddingEvents, datesOf, events, invitationSides, receptionEvents, scheduleOf } from '../config/wedding';
import { ALL_EVENTS_FILE, buildCalendar, calendarFiles, escapeText, foldLine, googleCalendarUrl } from './calendar';

const STAMP = new Date('2026-12-01T00:00:00Z');
const unfold = (ics: string) => ics.replace(/\r\n /g, '');

describe('iCalendar output', () => {
  const ics = buildCalendar(events, { dtstamp: STAMP, siteUrl: 'https://example.com' });
  const lines = ics.split('\r\n');

  it('uses CRLF line endings and ends with a newline', () => {
    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  });

  it('keeps every physical line within 75 octets', () => {
    for (const line of lines) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });

  it('is a single VCALENDAR with a VTIMEZONE and seven events', () => {
    expect(lines[0]).toBe('BEGIN:VCALENDAR');
    expect(lines.filter((l) => l === 'BEGIN:VEVENT')).toHaveLength(7);
    expect(lines.filter((l) => l === 'END:VEVENT')).toHaveLength(7);
    expect(ics).toContain('BEGIN:VTIMEZONE\r\nTZID:Asia/Kolkata');
    expect(lines.at(-2)).toBe('END:VCALENDAR');
  });

  it('publishes the exact start times in Asia/Kolkata and no invented end times', () => {
    const starts = lines.filter((l) => l.startsWith('DTSTART;'));
    expect(starts).toEqual([
      'DTSTART;TZID=Asia/Kolkata:20270123T091500',
      'DTSTART;TZID=Asia/Kolkata:20270123T100000',
      'DTSTART;TZID=Asia/Kolkata:20270123T111500',
      'DTSTART;TZID=Asia/Kolkata:20270123T151500',
      'DTSTART;TZID=Asia/Kolkata:20270123T181500',
      'DTSTART;TZID=Asia/Kolkata:20270123T190000',
      'DTSTART;TZID=Asia/Kolkata:20270124T101500',
    ]);
    expect(ics).not.toMatch(/^DTEND/m);
    expect(ics).not.toMatch(/^DURATION/m);
  });

  it('gives every event a unique UID', () => {
    const uids = lines.filter((l) => l.startsWith('UID:'));
    expect(new Set(uids).size).toBe(7);
  });

  it('uses Paradise Bliss for venue events and Yois Hotel as the Barat start', () => {
    const text = unfold(ics);
    const barat = text.slice(text.indexOf('UID:barat'));
    expect(barat).toContain('LOCATION:Yois Hotel\\, Udaipur\\, Rajasthan\\, India');
    expect(barat).toContain('Ceremony venue: Paradise Bliss\\, Udaipur');
    const vinayak = text.slice(text.indexOf('UID:vinayak'), text.indexOf('UID:kalash'));
    expect(vinayak).toContain('LOCATION:Paradise Bliss\\, Udaipur\\, Rajasthan\\, India');
    expect(vinayak).toContain('GEO:24.6141053;73.7204119');
  });

  it('writes, for each invitation, one file for all its events plus one per event', () => {
    const files = calendarFiles({ dtstamp: STAMP });
    const names = files.map((file) => file.fileName);
    expect(names[0]).toBe(ALL_EVENTS_FILE);
    expect(names).toContain(`bride/${ALL_EVENTS_FILE}`);
    expect(names).toContain('bride/sangeet.ics');
    expect(names).toContain(`reception/${ALL_EVENTS_FILE}`);
    expect(names).toContain('reception/sangeet-reception.ics');
    expect(names).toContain('bride-reception/sangeet.ics');
    expect(names).toContain('bride-wedding/wedding.ics');
    expect(files).toHaveLength(
      scheduleOf(events).length +
        1 +
        brideEvents.length +
        1 +
        receptionEvents.length +
        1 +
        brideReceptionEvents.length +
        1 +
        brideWeddingEvents.length +
        1,
    );
    expect(new Set(names).size).toBe(names.length);
    for (const file of files.filter((f) => !f.fileName.endsWith(ALL_EVENTS_FILE))) {
      expect(file.content.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    }
  });
});

describe('rituals that share a card', () => {
  const card = events[0];
  const files = calendarFiles({ dtstamp: STAMP });
  const groom = unfold(files.find((f) => f.fileName === ALL_EVENTS_FILE)!.content);

  it('shows Vinayak Sthapana and Kalash on one card, starting at the first ritual', () => {
    expect(card.title).toBe('Vinayak Sthapana & Kalash');
    expect(card.rituals?.map((ritual) => [ritual.title, ritual.time])).toEqual([
      ['Vinayak Sthapana', '09:15'],
      ['Kalash', '10:00'],
    ]);
    expect(card.time).toBe(card.rituals?.[0].time);
    expect(events).toHaveLength(6);
    expect(events.map((event) => event.id)).toContain('tilak');
  });

  it('keeps a calendar entry, file and UID for each ritual', () => {
    expect(scheduleOf(events)).toHaveLength(7);
    expect(groom).toContain('UID:vinayak-sthapana-20270123@');
    expect(groom).toContain('UID:kalash-20270123@');
    expect(groom).toContain("SUMMARY:Kalash · Monil & Steffi's Wedding");
    expect(groom).not.toContain('Vinayak Sthapana & Kalash');
    const kalash = files.find((f) => f.fileName === 'kalash.ics')!.content;
    expect(kalash).toContain('DTSTART;TZID=Asia/Kolkata:20270123T100000');
    expect(files.map((f) => f.fileName)).not.toContain(`${card.id}.ics`);
  });

  it('lists the rituals in time order among the other celebrations', () => {
    expect(scheduleOf(events).map((event) => event.id)).toEqual([
      'vinayak-sthapana',
      'kalash',
      'carnival',
      'mayra',
      'tilak',
      'sangeet-reception',
      'barat',
    ]);
  });
});

describe("the bride's invitation calendar", () => {
  const files = calendarFiles({ dtstamp: STAMP, siteUrl: 'https://example.com' });
  const groom = unfold(files.find((f) => f.fileName === ALL_EVENTS_FILE)!.content);
  const bride = unfold(files.find((f) => f.fileName === `bride/${ALL_EVENTS_FILE}`)!.content);

  it("publishes the bride's seven celebrations at their start times", () => {
    expect(bride.split('\r\n').filter((l) => l.startsWith('DTSTART;'))).toEqual([
      'DTSTART;TZID=Asia/Kolkata:20270123T091500',
      'DTSTART;TZID=Asia/Kolkata:20270123T111500',
      'DTSTART;TZID=Asia/Kolkata:20270123T151500',
      'DTSTART;TZID=Asia/Kolkata:20270123T181500',
      'DTSTART;TZID=Asia/Kolkata:20270123T191500',
      'DTSTART;TZID=Asia/Kolkata:20270124T081500',
      'DTSTART;TZID=Asia/Kolkata:20270124T111500',
    ]);
    expect(bride).toContain('SUMMARY:Barat Aagman');
  });

  it("never shares a UID with the groom's calendar", () => {
    const uids = (ics: string) => ics.split('\r\n').filter((l) => l.startsWith('UID:'));
    for (const uid of uids(bride)) expect(uid).toMatch(/^UID:bride-/);
    expect(uids(groom).filter((uid) => uids(bride).includes(uid))).toEqual([]);
  });

  it("links back to the bride's page and stays at Paradise Bliss", () => {
    expect(bride).toContain('URL:https://example.com/bride/');
    expect(groom).toContain('URL:https://example.com/\r\n');
    expect(bride).not.toContain('Yois Hotel');
  });

  it("names Steffi first on the bride's calendar and Monil first on the groom's", () => {
    expect(bride).toContain("X-WR-CALNAME:Steffi & Monil's Wedding");
    expect(bride).toContain("SUMMARY:Barat Aagman · Steffi & Monil's Wedding");
    // (PRODID is the file's internal maker id, never shown to guests.)
    expect(bride.replace(/^PRODID:.*$/m, '')).not.toContain('Monil & Steffi');
    expect(groom).toContain("X-WR-CALNAME:Monil & Steffi's Wedding");
    expect(groom).not.toContain('Steffi & Monil');
    const google = new URL(googleCalendarUrl(brideEvents[0], undefined, 'bride'));
    expect(google.searchParams.get('text')).toContain('Steffi & Monil');
  });
});

describe("the Sangeet & Reception invitation", () => {
  const files = calendarFiles({ dtstamp: STAMP, siteUrl: 'https://example.com' });
  const groom = unfold(files.find((f) => f.fileName === ALL_EVENTS_FILE)!.content);
  const reception = unfold(files.find((f) => f.fileName === `reception/${ALL_EVENTS_FILE}`)!.content);

  it("holds the groom's Sangeet & Reception card and nothing else", () => {
    expect(receptionEvents).toEqual([events.find((event) => event.id === 'sangeet-reception')]);
    expect(invitationSides.reception.path).toBe('reception/');
    expect(invitationSides.reception.rsvpCard).toBe(invitationSides.groom.rsvpCard);
    expect(files.filter((f) => f.fileName.startsWith('reception/')).map((f) => f.fileName)).toEqual([
      `reception/${ALL_EVENTS_FILE}`,
      'reception/sangeet-reception.ics',
    ]);
  });

  it('counts down to the evening and gives its single date', () => {
    expect(new Date(datesOf(invitationSides.reception).countdownTarget).toISOString()).toBe('2027-01-23T13:30:00.000Z');
    expect(datesOf(invitationSides.reception).label).toBe('23 January 2027');
    expect(datesOf(invitationSides.groom).label).toBe('23 – 24 January 2027');
  });

  it("publishes the one event, links back to its page and never shares a UID with the groom's", () => {
    expect(reception.split('\r\n').filter((l) => l.startsWith('DTSTART;'))).toEqual(['DTSTART;TZID=Asia/Kolkata:20270123T190000']);
    expect(reception).toContain("SUMMARY:Sangeet & Reception · Monil & Steffi's Wedding");
    expect(reception).toContain('URL:https://example.com/reception/');
    expect(reception).not.toContain('Barat');
    const uids = (ics: string) => ics.split('\r\n').filter((l) => l.startsWith('UID:'));
    expect(uids(reception)).toEqual(['UID:reception-sangeet-reception-20270123@monil-steffi-wedding.invite']);
    expect(uids(groom).filter((uid) => uids(reception).includes(uid))).toEqual([]);
  });
});

describe("the bride's Sangeet invitation", () => {
  const files = calendarFiles({ dtstamp: STAMP, siteUrl: 'https://example.com' });
  const bride = unfold(files.find((f) => f.fileName === `bride/${ALL_EVENTS_FILE}`)!.content);
  const evening = unfold(files.find((f) => f.fileName === `bride-reception/${ALL_EVENTS_FILE}`)!.content);
  const side = invitationSides.brideReception;

  it("holds the bride's own Sangeet card, unchanged, and is otherwise the bride's invitation", () => {
    expect(brideReceptionEvents).toEqual([brideEvents.find((event) => event.id === 'sangeet')]);
    expect(side.path).toBe('bride-reception/');
    expect(side.order).toEqual(['bride', 'groom']);
    expect(side.opening).toBe('formal');
    expect(side.host).toBe('Khatol Family');
    expect(side.rsvpCard).toBe(invitationSides.bride.rsvpCard);
    expect(side.familiesSignoff).toBe('Khatol Family');
  });

  it('counts down to 7:15 PM on 23 January', () => {
    expect(new Date(datesOf(side).countdownTarget).toISOString()).toBe('2027-01-23T13:45:00.000Z');
    expect(datesOf(side).label).toBe('23 January 2027');
  });

  it("publishes the one event with Steffi first, links back to its page and never shares a UID with the bride's", () => {
    expect(evening.split('\r\n').filter((l) => l.startsWith('DTSTART;'))).toEqual(['DTSTART;TZID=Asia/Kolkata:20270123T191500']);
    expect(evening).toContain("SUMMARY:Sangeet · Steffi & Monil's Wedding");
    expect(evening).toContain('URL:https://example.com/bride-reception/');
    const uids = (ics: string) => ics.split('\r\n').filter((l) => l.startsWith('UID:'));
    expect(uids(evening)).toEqual(['UID:brideReception-sangeet-20270123@monil-steffi-wedding.invite']);
    expect(uids(bride).filter((uid) => uids(evening).includes(uid))).toEqual([]);
  });

});

describe("the bride's Wedding invitation", () => {
  const files = calendarFiles({ dtstamp: STAMP, siteUrl: 'https://example.com' });
  const bride = unfold(files.find((f) => f.fileName === `bride/${ALL_EVENTS_FILE}`)!.content);
  const wedding = unfold(files.find((f) => f.fileName === `bride-wedding/${ALL_EVENTS_FILE}`)!.content);
  const side = invitationSides.brideWedding;
  const baratAagman = brideEvents.find((event) => event.id === 'barat-aagman')!;

  it("holds the bride's Barat Aagman card, titled Wedding, has no gallery, and is otherwise the bride's invitation", () => {
    expect(brideWeddingEvents).toEqual([{ ...baratAagman, id: 'wedding', title: 'Wedding' }]);
    expect(baratAagman.title).toBe('Barat Aagman');
    expect(side.path).toBe('bride-wedding/');
    expect(side.order).toEqual(['bride', 'groom']);
    expect(side.opening).toBe('formal');
    expect(side.host).toBe('Khatol Family');
    expect(side.hostInvite).toBe(invitationSides.bride.hostInvite);
    expect(side.gallery).toBe(false);
    expect(side.couplePhoto).toBe('couple');
    expect(side.rsvpCard).toBe(invitationSides.bride.rsvpCard);
    expect(side.familiesSignoff).toBe('Khatol Family');
  });

  it('counts down to 11:15 AM on 24 January', () => {
    expect(new Date(datesOf(side).countdownTarget).toISOString()).toBe('2027-01-24T05:45:00.000Z');
    expect(datesOf(side).label).toBe('24 January 2027');
  });

  it("publishes the one event as Wedding, links back to its page and never shares a UID with the bride's", () => {
    expect(files.filter((f) => f.fileName.startsWith('bride-wedding/')).map((f) => f.fileName)).toEqual([
      `bride-wedding/${ALL_EVENTS_FILE}`,
      'bride-wedding/wedding.ics',
    ]);
    expect(wedding.split('\r\n').filter((l) => l.startsWith('DTSTART;'))).toEqual(['DTSTART;TZID=Asia/Kolkata:20270124T111500']);
    expect(wedding).toContain("SUMMARY:Wedding · Steffi & Monil's Wedding");
    expect(wedding).not.toContain('Aagman');
    expect(wedding).toContain('URL:https://example.com/bride-wedding/');
    const uids = (ics: string) => ics.split('\r\n').filter((l) => l.startsWith('UID:'));
    expect(uids(wedding)).toEqual(['UID:brideWedding-wedding-20270124@monil-steffi-wedding.invite']);
    expect(uids(bride).filter((uid) => uids(wedding).includes(uid))).toEqual([]);
  });
});

describe('every invitation', () => {
  it('gets its own folder name, so no address can open the wrong one', () => {
    const folders = Object.values(invitationSides).map((s) => s.path);
    expect(new Set(folders).size).toBe(folders.length);
    for (const path of folders.filter(Boolean)) expect(path).toMatch(/^[\w-]+\/$/);
  });
});

describe('helpers', () => {
  it('escapes TEXT values', () => {
    expect(escapeText('a, b; c\\d\ne')).toBe('a\\, b\\; c\\\\d\\ne');
  });

  it('folds long lines without splitting multi-byte characters', () => {
    const line = `SUMMARY:${'Sangeet · Monil & Steffi — '.repeat(6)}`;
    const folded = foldLine(line);
    expect(unfold(folded)).toBe(line);
    for (const part of folded.split('\r\n')) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
  });

  it('builds a Google Calendar link in UTC with the same start and end', () => {
    const url = new URL(googleCalendarUrl(scheduleOf(events)[0]));
    expect(url.searchParams.get('dates')).toBe('20270123T034500Z/20270123T034500Z');
    expect(url.searchParams.get('ctz')).toBe('Asia/Kolkata');
    expect(url.searchParams.get('text')).toContain('Vinayak Sthapana');
  });
});
