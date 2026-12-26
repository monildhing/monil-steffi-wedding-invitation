/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  WEDDING CONFIGURATION — the single source of truth for the invitation.
 *
 *  Every name, date, time, venue and line of copy shown on the website (and in
 *  the generated calendar files) comes from this file. Edit here; components
 *  never hard-code wedding details.
 *
 *  This file must stay free of browser-only APIs (no `window`, no
 *  `import.meta.env`, no `import.meta.glob`) because the build step also
 *  imports it to generate the static .ics calendar files.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** IANA time zone used for every date and time on the site. */
export const TIME_ZONE = 'Asia/Kolkata';

/** India Standard Time is a fixed offset (India has no daylight saving). */
export const IST_OFFSET = '+05:30';

/* ─── The couple ─────────────────────────────────────────────────────────── */

export const couple = {
  groom: { firstName: 'Monil', lastName: 'Dhing', fullName: 'Monil Dhing' },
  bride: { firstName: 'Steffi', lastName: 'Khatol', fullName: 'Steffi Khatol' },
} as const;

export type Partner = keyof typeof couple;

/* ─── Families ───────────────────────────────────────────────────────────── */

export interface FamilyRelation {
  /** e.g. "Son of" */
  label: string;
  /** Each entry renders on its own line, joined by an ampersand. */
  names: string[];
}

export interface FamilySide {
  title: string;
  person: string;
  /** Parents first, then each older generation; each invitation picks its display order (`InvitationSide.familyOrder`). */
  relations: FamilyRelation[];
}

export const families: { groom: FamilySide; bride: FamilySide } = {
  groom: {
    title: "The Groom's Family",
    person: couple.groom.fullName,
    relations: [
      { label: 'Son of', names: ['Azad & Ajay Dhing'] },
      { label: 'Grandson of', names: ['Late Tara Devi Ji Dhing', 'Late Roshan Lal Ji Dhing'] },
      { label: 'Great-grandson of', names: ['Late Mohan Bai Ji', 'Late Chogga Lal Ji Dhing'] },
    ],
  },
  bride: {
    title: "The Bride's Family",
    person: `${couple.bride.fullName} (Neha)`,
    relations: [
      { label: 'Daughter of', names: ['Prabha & Sushil Khatol'] },
      { label: 'Granddaughter of', names: ['Nila Devi Ji Khatol', 'Shyam Lal Ji Khatol'] },
    ],
  },
};

/* ─── Venues ─────────────────────────────────────────────────────────────── */

export type VenueId = 'paradiseBliss' | 'yoisHotel';

export interface Venue {
  id: VenueId;
  name: string;
  city: string;
  region: string;
  country: string;
  /** One-line address used in calendar entries. */
  address: string;
  /** Opens Google Maps (browser or the Maps app on phones). */
  mapsUrl: string;
  /**
   * Optional embeddable map (no API key required). Use the address from Google
   * Maps → Share → Embed a map (https://www.google.com/maps/embed?pb=…). The old
   * maps.google.com/maps?…&output=embed form redirects through a response that
   * forbids framing, which some browsers and in-app viewers refuse to show.
   */
  embedUrl?: string;
  coordinates?: { lat: number; lng: number };
}

export const venues: Record<VenueId, Venue> = {
  paradiseBliss: {
    id: 'paradiseBliss',
    name: 'Paradise Bliss',
    city: 'Udaipur',
    region: 'Rajasthan',
    country: 'India',
    address: 'Paradise Bliss, Udaipur, Rajasthan, India',
    coordinates: { lat: 24.6141053, lng: 73.7204119 },
    mapsUrl:
      'https://www.google.com/maps/place/Hotel+Paradise+Bliss/@24.6141053,73.7204119,17z/data=!4m9!3m8!1s0x3967e52bcff10535:0xad806dbb2bee3455!5m2!4m1!1i2!8m2!3d24.6141053!4d73.7204119!16s%2Fg%2F11x5l9d7qs',
    embedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7254.4!2d73.7204119!3d24.6141053!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3967e52bcff10535%3A0xad806dbb2bee3455!2sHotel%20Paradise%20Bliss!5e0!3m2!1sen!2sin!4v1765000000000!5m2!1sen!2sin',
  },
  yoisHotel: {
    id: 'yoisHotel',
    name: 'Yois Hotel',
    city: 'Udaipur',
    region: 'Rajasthan',
    country: 'India',
    address: 'Yois Hotel, Udaipur, Rajasthan, India',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Yois%20Hotel%20Udaipur',
  },
};

/* ─── Dates ──────────────────────────────────────────────────────────────── */

export const wedding = {
  datesLabel: '23 – 24 January 2027',
  city: 'Udaipur',
  region: 'Rajasthan',
  mainVenueId: 'paradiseBliss' as VenueId,
  /**
   * Countdown target: 23 January 2027, 9:15 AM IST — the first celebration on
   * both invitations (Vinayak Sthapana / Sava Haath Kaam & Tani Toran).
   */
  countdownTarget: `2027-01-23T09:15:00${IST_OFFSET}`,
  /** After this moment the countdown shows the "thank you" message. */
  celebrationsEnd: `2027-01-25T00:00:00${IST_OFFSET}`,
};

export interface CelebrationDay {
  day: 1 | 2;
  /** ISO date, YYYY-MM-DD (IST) */
  date: string;
  label: string;
  subtitle: string;
}

export const celebrationDays: CelebrationDay[] = [
  { day: 1, date: '2027-01-23', label: 'Day One', subtitle: 'A Day of Rituals & Revelry' },
  { day: 2, date: '2027-01-24', label: 'Day Two', subtitle: 'The Wedding Day' },
];

/* ─── Events ─────────────────────────────────────────────────────────────── */

/** Visual theme of an event card (colour accents live in styles/theme.css). */
export type EventTheme = 'saffron' | 'kumkum' | 'carnival' | 'forest' | 'sindoor' | 'night' | 'royal';

/** Built-in illustrated scene for an event (see components/art/EventArt.tsx). */
export type EventArtKey = 'vinayak' | 'kalash' | 'carnival' | 'mayra' | 'tilak' | 'sangeet' | 'barat';

/** Named caricature slots (see config/assets.ts). */
export type CaricatureSlot = 'couple' | 'carnival' | 'mayra' | 'sangeet' | 'barat' | 'closing';

/** One of the rituals that share a card (`WeddingEvent.rituals`). */
export interface Ritual {
  /** Also its calendar file name and calendar UID. */
  id: string;
  title: string;
  /** 24-hour start time in IST, HH:MM. */
  time: string;
  /** Written to its calendar entry (the card shows the card's own description). */
  description: string;
}

export interface WeddingEvent {
  /** Stable id — also the calendar file name and calendar UID. */
  id: string;
  title: string;
  day: 1 | 2;
  /** ISO date in IST, YYYY-MM-DD */
  date: string;
  /** 24-hour start time in IST, HH:MM. No end times are published. */
  time: string;
  description: string;
  /**
   * Two or more rituals shown together on this one card, each with its own
   * time (the card's `time` is the first one's). Each ritual keeps its own
   * calendar entry and its own line in the Save the Date schedule; it takes
   * its date, venue and the rest from the card.
   */
  rituals?: Ritual[];
  /** Where the event takes place. */
  venueId: VenueId;
  /** Where the event starts, when different from the venue (Barat). */
  startVenueId?: VenueId;
  /** The meal served, shown as a point beneath the venue, like a subheading ("Lunch"). */
  meal?: 'Lunch' | 'Dinner';
  /** A short extra line shown beneath the venue (under the meal, if any), e.g. a dinner arrangement. */
  note?: string;
  theme: EventTheme;
  art: EventArtKey;
  caricature?: CaricatureSlot;
  /** Make the card larger and more festive. */
  grand?: boolean;
  /**
   * The card's look. Leave it out for the ornate card, like a page of a printed
   * invitation: its scene under a cusped arch between palace pillars, hung with
   * a marigold garland and roses, and its details centred below, on a plain
   * card with a double gold border (components/OrnateEventCard.tsx).
   * 'standard': the plain card, its artwork above the details (EventCard in
   * EventSection.tsx).
   */
  design?: 'standard';
}

/**
 * The GROOM'S invitation: his family's seven celebrations on six cards, in
 * order. Vinayak Sthapana and Kalash share the first card.
 * (The bride's list is `brideEvents` below; see `invitationSides`.)
 * Assumption: every 23 January event is held at Paradise Bliss. If any event
 * moves, change its `venueId` (add a new venue above if needed).
 */
export const events: WeddingEvent[] = [
  {
    id: 'vinayak-sthapana-kalash',
    title: 'Vinayak Sthapana & Kalash',
    day: 1,
    date: '2027-01-23',
    time: '09:15',
    description:
      'Our celebrations begin with the blessings of Lord Ganesha at the sacred Vinayak Sthapana, followed by the Kalash ceremony, as the women of the family come together in a beautiful tradition.',
    rituals: [
      {
        // (The ids are the ones these entries always had, so calendars that already hold them update in place.)
        id: 'vinayak-sthapana',
        title: 'Vinayak Sthapana',
        time: '09:15',
        description:
          'Beginning our celebrations with the blessings of Lord Ganesha. Join us for the sacred Vinayak Sthapana ceremony.',
      },
      {
        id: 'kalash',
        title: 'Kalash',
        time: '10:00',
        description:
          'A beautiful traditional celebration as the women of the family come together for the Kalash ceremony.',
      },
    ],
    venueId: 'paradiseBliss',
    theme: 'saffron',
    art: 'vinayak',
  },
  {
    id: 'carnival',
    title: 'Carnival',
    day: 1,
    date: '2027-01-23',
    time: '11:15',
    description:
      'Let the fun begin! Join us for a day full of masti, laughter, delicious lunch, exciting games, fun stalls and unforgettable memories.',
    venueId: 'paradiseBliss',
    meal: 'Lunch',
    theme: 'carnival',
    art: 'carnival',
    caricature: 'carnival',
  },
  {
    // (Keeps its old id, so calendars that already hold this entry update in place.)
    id: 'mayra',
    title: 'Battisi & Mayra',
    day: 1,
    date: '2027-01-23',
    time: '15:15',
    description:
      'An auspicious family celebration. We warmly invite Mama and the entire maternal family to join us for the special Battisi & Mayra ceremonies.',
    venueId: 'paradiseBliss',
    theme: 'forest',
    art: 'mayra',
    caricature: 'mayra',
  },
  {
    id: 'tilak',
    title: 'Tilak',
    day: 1,
    date: '2027-01-23',
    time: '18:15',
    description:
      'An evening of togetherness as both families come together to exchange blessings, meet, greet and celebrate the beautiful union.',
    venueId: 'paradiseBliss',
    theme: 'sindoor',
    art: 'tilak',
  },
  {
    id: 'sangeet-reception',
    title: 'Sangeet & Reception',
    day: 1,
    date: '2027-01-23',
    time: '19:00',
    description:
      'An evening filled with music, dance, laughter and celebration! Join us as our loved ones take the stage with special dance performances to celebrate the bride and groom, followed by a delightful dinner. Dinner arrangements will also be made before sunset.',
    venueId: 'paradiseBliss',
    meal: 'Dinner',
    note: 'Special arrangements for dinner before sunset',
    theme: 'night',
    art: 'sangeet',
    caricature: 'sangeet',
    grand: true,
  },
  {
    id: 'barat',
    title: 'Barat',
    day: 2,
    date: '2027-01-24',
    time: '10:15',
    description:
      "The big day is here! Join us as the groom's Barat begins its joyful journey from Yois Hotel, followed by the wedding ceremony, varmala and sacred pheras at Paradise Bliss.",
    venueId: 'paradiseBliss',
    startVenueId: 'yoisHotel',
    meal: 'Lunch',
    theme: 'royal',
    art: 'barat',
    caricature: 'barat',
    grand: true,
  },
];

/**
 * The BRIDE'S invitation: her family's seven celebrations, in order.
 * Ids only need to be unique within this list (they name the calendar files
 * in calendar/bride/). Assumption: every event is at Paradise Bliss.
 */
export const brideEvents: WeddingEvent[] = [
  {
    id: 'tani-toran',
    title: 'Sava Haath Kaam / Tani Toran',
    day: 1,
    date: '2027-01-23',
    time: '09:15',
    description:
      'Our celebrations begin on an auspicious note with the traditional Sava Haath Kaam and Tani Toran rituals, seeking blessings for the joyful days ahead.',
    venueId: 'paradiseBliss',
    theme: 'saffron',
    art: 'vinayak',
  },
  {
    id: 'carnival',
    title: 'Carnival',
    day: 1,
    date: '2027-01-23',
    time: '11:15',
    description:
      'Let the fun begin! Join us for a day full of masti, laughter, delicious lunch, exciting games, fun stalls and unforgettable memories.',
    venueId: 'paradiseBliss',
    meal: 'Lunch',
    theme: 'carnival',
    art: 'carnival',
    caricature: 'carnival',
  },
  {
    id: 'battisi-mayra',
    title: 'Battisi & Mayra',
    day: 1,
    date: '2027-01-23',
    time: '15:15',
    description:
      'An auspicious family celebration. We warmly welcome Mama and the entire Nanihal as they join us with love and blessings for the Battisi & Mayra ceremonies.',
    venueId: 'paradiseBliss',
    theme: 'forest',
    art: 'mayra',
    caricature: 'mayra',
  },
  {
    id: 'tika-pagepadni',
    title: 'Tika & Pagepadni',
    day: 1,
    date: '2027-01-23',
    time: '18:15',
    description:
      'An evening of togetherness as both families come together to exchange blessings, meet, greet and celebrate the beautiful union.',
    venueId: 'paradiseBliss',
    theme: 'sindoor',
    art: 'tilak',
  },
  {
    id: 'sangeet',
    title: 'Sangeet',
    day: 1,
    date: '2027-01-23',
    time: '19:15',
    description:
      'An evening filled with music, dance, laughter and celebration! Join us as our loved ones take the stage with special dance performances to celebrate the bride and groom, followed by a delightful dinner.',
    venueId: 'paradiseBliss',
    meal: 'Dinner',
    note: 'Special dinner arrangement before 6 PM',
    theme: 'night',
    art: 'sangeet',
    caricature: 'sangeet',
    grand: true,
  },
  {
    id: 'mama-chuda',
    title: 'Jhol / Mama Chuda',
    day: 2,
    date: '2027-01-24',
    time: '08:15',
    description:
      "A tender morning of tradition as the bride's Mama blesses her with her wedding chuda, surrounded by the love of the whole family.",
    venueId: 'paradiseBliss',
    theme: 'kumkum',
    art: 'kalash',
  },
  {
    id: 'barat-aagman',
    title: 'Barat Aagman',
    day: 2,
    date: '2027-01-24',
    time: '11:15',
    description:
      "The big day is here! Join us in welcoming the groom's Barat to Paradise Bliss, followed by the wedding ceremony, varmala and sacred pheras.",
    venueId: 'paradiseBliss',
    meal: 'Lunch',
    theme: 'royal',
    art: 'barat',
    caricature: 'barat',
    grand: true,
  },
];

/**
 * The SANGEET & RECEPTION invitation: the groom's Sangeet & Reception card
 * alone, for guests invited to that evening only (see `invitationSides.reception`).
 * It is the same card as in `events`, so a change there shows on both.
 */
export const receptionEvents: WeddingEvent[] = events.filter((event) => event.id === 'sangeet-reception');

/**
 * The bride's family's invitation to that evening: the bride's Sangeet card
 * alone, as it is in `brideEvents` (see `invitationSides.brideReception`).
 */
export const brideReceptionEvents: WeddingEvent[] = brideEvents.filter((event) => event.id === 'sangeet');

/**
 * The bride's family's invitation to the wedding day alone (see
 * `invitationSides.brideWedding`): her Barat Aagman card, titled "Wedding".
 * Everything else on the card (time, lunch, words, artwork) comes from
 * `brideEvents`, so a change there shows on both.
 */
export const brideWeddingEvents: WeddingEvent[] = brideEvents
  .filter((event) => event.id === 'barat-aagman')
  .map((event) => ({ ...event, id: 'wedding', title: 'Wedding' }));

/**
 * A list's celebrations one ritual at a time, in time order: a card that
 * holds several rituals becomes one entry for each. Used for calendar files
 * and the Save the Date schedule; the celebration cards use the list itself.
 */
export function scheduleOf(list: WeddingEvent[]): WeddingEvent[] {
  return list
    .flatMap(({ rituals, ...event }) => (rituals ? rituals.map((ritual) => ({ ...event, ...ritual })) : [event]))
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
}

/* ─── The invitations: groom's, bride's, and each family's evening ───────── */

/**
 * The invitation comes in five versions. All show the same couple, families
 * and venue; each has its own celebrations and its own RSVP page.
 *
 *   groom          → the site's address, e.g. https://…/              (sent by Monil's family)
 *   bride          → the same address + bride/, e.g. https://…/bride/ (sent by Steffi's family)
 *   reception      → the same address + reception/, e.g. https://…/reception/
 *                    (sent by Monil's family to guests invited to the Sangeet & Reception only)
 *   brideReception → the same address + bride-reception/, e.g. https://…/bride-reception/
 *                    (sent by Steffi's family to guests invited to the Sangeet only)
 *   brideWedding   → the same address + bride-wedding/, e.g. https://…/bride-wedding/
 *                    (sent by Steffi's family to guests invited to the wedding on 24 January only)
 *
 * The build writes a separate page for each (see vite.config.ts), so each
 * link opens straight into the right version, with its own calendar files.
 */
export type InvitationSideId = 'groom' | 'bride' | 'reception' | 'brideReception' | 'brideWedding';

/** An invitation's own dates, when it covers only part of the celebrations. */
export interface SideDates {
  /** Shown on the envelope, beside the couple, in the footer and in the link preview, e.g. "23 January 2027". */
  label: string;
  /** The countdown runs to this moment (ISO, IST): the invitation's first celebration. */
  countdownTarget: string;
}

export interface RsvpContact {
  name: string;
  /** Indian mobile number as you'd like it shown, e.g. "99288 00354" (+91 is added for calling). */
  phone: string;
}

export interface BlessingFamily {
  /** e.g. "Khatol Family". Leave it out for a group of members with no family name: they're listed without an "& All …" line. */
  name?: string;
  /** Shown under the name, e.g. "Nanihal" (or above the members, e.g. "Maternal Family") */
  relation?: string;
  /** Shown in brackets, e.g. "Bikaner, Jaipur" */
  place?: string;
  /** Family members named one by one, e.g. "Bhagwati Lal & Sarita Devi"; then "& All {name}" closes the list. */
  members?: string[];
  /** Lets short names (e.g. the children's) share lines, centred, instead of one per line. */
  inline?: boolean;
}

/** The RSVP page, set like the last page of a printed card. */
export interface RsvpCard {
  /** Shown under "R.S.V.P." */
  names: string[];
  /** Shown under "With love and blessings of" */
  blessings: BlessingFamily[];
  /** Shown under "For any queries", each with Call and WhatsApp buttons. */
  contacts: RsvpContact[];
}

export interface InvitationSide {
  id: InvitationSideId;
  /** Written to the "Invited By" column of the RSVP sheet. */
  label: string;
  /**
   * Where this version is served, relative to the site root ('', 'bride/', 'reception/', 'bride-reception/' or 'bride-wedding/');
   * also its calendar sub-folder. One folder name each, all different: the page finds its version by the last one.
   */
  path: '' | `${string}/`;
  /** Leave it out for the whole wedding's dates (`wedding`); see `datesOf`. */
  dates?: SideDates;
  /** The line above the celebration cards; leave it out for `copy.events.intro`. */
  eventsIntro?: string;
  /** Whose name, photo and family come first throughout this invitation. */
  order: readonly [Partner, Partner];
  /**
   * The order of the "Son of / Grandson of …" lines on the family cards:
   * 'parentsFirst' as written in `families`, or 'eldersFirst' (great-grandparents, then grandparents, then parents).
   */
  familyOrder: 'parentsFirst' | 'eldersFirst';
  /** Shows the "Moments" photo gallery (`gallery` in assets.ts); false leaves the section out. */
  gallery: boolean;
  /** The photo under the couple's names: 'couple' or 'prayer' (the mehndi hands), from `photos` in assets.ts. */
  couplePhoto: 'couple' | 'prayer';
  /**
   * The first page, above the envelope. 'formal': "Together with our families",
   * "Monil & Steffi", then "Invite you to celebrate their wedding" (copy.opening).
   * 'names': just the couple, "Monil Weds Steffi".
   */
  opening: 'formal' | 'names';
  /** Who invites the guest, after the countdown: "{host} {hostInvite} Monil & Steffi". */
  host: string;
  /** Follows `host`: "invites you to …" for a family, "invite you to …" for a couple. */
  hostInvite: string;
  events: WeddingEvent[];
  /** The RSVP page; null hides it until the details are ready. */
  rsvpCard: RsvpCard | null;
  /**
   * Ends the invitation with "With Love, {familiesSignoff}", after the
   * couple's sign-off. null leaves it out.
   */
  familiesSignoff: string | null;
}

/** The groom's and bride's invitations, to all their family's celebrations. */
const familyInvitations: Record<'groom' | 'bride', InvitationSide> = {
  groom: {
    id: 'groom',
    label: "Groom's Family",
    path: '',
    order: ['groom', 'bride'],
    // The groom's family lists the elders first: Great-grandson of, Grandson of, then Son of.
    familyOrder: 'eldersFirst',
    gallery: true,
    couplePhoto: 'couple',
    opening: 'names',
    host: 'Ajay & Azad Dhing',
    hostInvite: 'invite you to join us for the wedding celebration of',
    events,
    rsvpCard: {
      names: ['Arpita & Ashish Ji Bohra', 'Chinmay Dhing'],
      blessings: [
        {
          name: 'Dhing Family',
          members: [
            'Mandan Lal Ji & Sayar Bai Ji',
            'Bhagwati Lal Ji & Sarita Devi Ji',
            'Lt. Basnital Lal Ji & Kanak Devi Ji',
            'Lt Sawai Lal Ji & Vimla Devi Ji',
            'Babulal Ji & Sushila Devi Ji',
            'Ramesh Ji & Manju Ji',
            'Rajesh Ji & Rekha Ji',
            'Prakash Ji & Lt. Madhu Ji',
            'Vijay Ji & Anjana Ji',
            'Gautam Ji & Maina Ji',
            'Sandeep Ji & Archana Ji',
            'Sonu Ji & Ankita Ji',
            'Dr. Amit Ji & Deepali Ji',
            'Ashish Ji & Shruti Ji',
          ],
        },
        {
          name: 'Nagori Family',
          relation: 'Maternal Family',
          members: [
            'Smt. Ugam Bai Ji & Lt. Basanti Lal Ji',
            'Ajit Ji & Saroj Ji',
            'Gautam Ji & Madhu Ji',
            'Nirmal Ji & Kiran Ji',
            'Jayantilal Ji & Chandan Bala Ji',
            'Arvind Ji & Lt. Seema Ji',
            'Dhawal & Vaishali',
            'Bhavika , Bhavya , Surbhi , Preet'
          ],
        },
        {
          // No family name: just the names, after the divider.
          members: [
            'Sajjan Bai Ji & Lt Shanti Lal ji Mehta',
            'Prem Lata Ji & Kanak Mal Ji Dak',
            'Madhu Ji & Subhash Ji Pitaliya',
            'Rekha Ji & Sunil Ji Lasod',
            'Asha Ji & Suresh Ji Jaroli',
            'Hema Ji & Paras Ji Fafaria',
            'Shweta Ji & Ritesh Ji Kothari',
            'Surbhi Ji & Prakash Ji Dak',
          ],
        },
        {
          // The children of the family.
          relation: 'Little Hearts, Big Love',
          inline: true,
          members: ['Saurabh' , 'Rahul', 'Ritik', 'Kavyansh' ,'Poshita' , 'Darshita', 'Kimaya' , 'Kanika', 'Niyati' , 'Ayansh'],
        },
      ],
      // No contact numbers yet for the groom's side; the "For any queries" block stays hidden while this is empty.
      contacts: [],
    },
    // Ends with the family's own "With Love", below the couple's closing photo and sign-off.
    familiesSignoff: 'Dhing Family',
  },
  bride: {
    id: 'bride',
    label: "Bride's Family",
    path: 'bride/',
    // The bride's family writes Steffi first everywhere on their invitation.
    order: ['bride', 'groom'],
    familyOrder: 'parentsFirst',
    gallery: true,
    couplePhoto: 'couple',
    opening: 'formal',
    host: 'Khatol Family',
    hostInvite: 'invites you to join us for the wedding celebration of',
    events: brideEvents,
    rsvpCard: {
      names: ['Ayushi Khatol'],
      blessings: [
        { name: 'Khatol Family', place: 'Bikaner, Jaipur' },
        { name: 'Pugalia Family', relation: 'Nanihal', place: 'Shri Dungargarh' },
      ],
      contacts: [
        { name: 'Sushil Khatol', phone: '99288 00354' },
        { name: 'Paras Pugalia', phone: '98293 70473' },
        { name: 'Ayushi Khatol', phone: '99540 53027' },
      ],
    },
    // Ends with the family's own "With Love", below the couple's closing photo and sign-off.
    familiesSignoff: 'Khatol Family',
  },
};

/** When a celebration starts, as an ISO date-time in IST: e.g. its invitation's countdown target. */
const startOf = (event: WeddingEvent) => `${event.date}T${event.time}:00${IST_OFFSET}`;

export const invitationSides: Record<InvitationSideId, InvitationSide> = {
  ...familyInvitations,
  /**
   * The groom's family's invitation to the Sangeet & Reception alone, without
   * the "Moments" gallery and with the prayer photo under the couple's names
   * instead of their portrait. In every other way it is the groom's invitation
   * (names, families, photos, RSVP page and sign-off), so changes to
   * `familyInvitations.groom` show here too.
   */
  reception: {
    ...familyInvitations.groom,
    id: 'reception',
    label: "Groom's Family · Sangeet & Reception",
    path: 'reception/',
    gallery: false,
    couplePhoto: 'prayer',
    hostInvite: 'invite you to join us for the Sangeet & Reception of',
    events: receptionEvents,
    eventsIntro: 'An evening of music, dance, laughter and love, in the City of Lakes.',
    dates: {
      label: '23 January 2027',
      countdownTarget: startOf(receptionEvents[0]),
    },
  },
  /**
   * The bride's family's invitation to the evening alone: her Sangeet card,
   * without the "Moments" gallery and with the prayer photo under the couple's
   * names instead of their portrait. In every other way it is the bride's
   * invitation (Steffi first, the formal opening, families, photos, RSVP page
   * with its contacts, and sign-off), so changes to `familyInvitations.bride`
   * show here too.
   */
  brideReception: {
    ...familyInvitations.bride,
    id: 'brideReception',
    label: "Bride's Family · Sangeet",
    path: 'bride-reception/',
    gallery: false,
    couplePhoto: 'prayer',
    hostInvite: 'invites you to join us for the Sangeet of',
    events: brideReceptionEvents,
    eventsIntro: 'An evening of music, dance, laughter and love, in the City of Lakes.',
    dates: {
      label: '23 January 2027',
      countdownTarget: startOf(brideReceptionEvents[0]),
    },
  },
  /**
   * The bride's family's invitation to the wedding day alone: her Barat Aagman
   * card, titled "Wedding" (`brideWeddingEvents`), without the "Moments"
   * gallery. In every other way it is the bride's invitation (Steffi first,
   * the formal opening, families, couple photo, RSVP page with its contacts,
   * and sign-off), so changes to `familyInvitations.bride` show here too.
   */
  brideWedding: {
    ...familyInvitations.bride,
    id: 'brideWedding',
    label: "Bride's Family · Wedding",
    path: 'bride-wedding/',
    gallery: false,
    events: brideWeddingEvents,
    // (The usual line, copy.events.intro, speaks of two days.)
    eventsIntro: 'A day of sacred vows, blessings and love, in the City of Lakes.',
    dates: {
      label: '24 January 2027',
      countdownTarget: startOf(brideWeddingEvents[0]),
    },
  },
};

/** A side's dates: its own, or the whole wedding's. */
export const datesOf = (side: Pick<InvitationSide, 'dates'>): SideDates =>
  side.dates ?? { label: wedding.datesLabel, countdownTarget: wedding.countdownTarget };

/** The couple's first names in a side's order: "Monil & Steffi", or "Steffi & Monil" on the bride's. */
export const coupleNames = (side: Pick<InvitationSide, 'order'>) => side.order.map((partner) => couple[partner].firstName).join(' & ');

/* ─── RSVP ───────────────────────────────────────────────────────────────── */

export const rsvpSettings = {
  /** Largest party size a guest can enter (including themselves). */
  maxGuests: 10,
  maxNameLength: 80,
  maxMessageLength: 600,
};

/* ─── Copy ───────────────────────────────────────────────────────────────── */

export const copy = {
  invocation: 'Shri Ganeshaya Namah',
  /** Shown in Devanagari above the transliteration. */
  invocationDevanagari: '॥ श्री गणेशाय नमः ॥',

  /** The first page; `lead` and `invite` only on a side whose `opening` is 'formal'. */
  opening: {
    lead: 'Together with our families',
    invite: 'Invite you to celebrate their wedding',
    cta: 'Tap to open invitation',
  },

  blessing: {
    message:
      'With the divine blessings of Lord Ganesha, we joyfully invite you to join us as we celebrate the beginning of a beautiful journey of love, togetherness and lifelong companionship.',
  },

  couple: {
    eyebrow: 'The Bride & Groom',
    heading: 'Two Hearts, One Beautiful Journey',
  },

  gallery: {
    eyebrow: 'Moments',
    heading: 'Our Story in Frames',
    intro: 'A few glimpses from our journey so far.',
    hint: 'Tap a photo to view it full screen',
  },

  families: {
    eyebrow: 'With the Blessings of',
    heading: 'Our Families',
  },

  countdown: {
    /** (Above the countdown: the invitation's first celebration, e.g. "23 January 2027 · 9:15 AM IST", from `datesOf`.) */
    heading: 'The Celebration Begins In',
    duringHeading: 'The Celebrations Have Begun',
    duringMessage: 'Our hearts are full. Thank you for being here with us in Udaipur as we celebrate together.',
    afterHeading: 'Happily Ever After',
    afterMessage:
      'Thank you for your love, blessings and presence. You made our celebrations truly unforgettable.',
  },

  events: {
    /** Not shown: names the section for screen readers (the invitation line above says it). */
    heading: 'Wedding Celebrations',
    intro: 'Two days of rituals, music, laughter and love, in the City of Lakes.',
  },

  venue: {
    eyebrow: 'The Venue',
    heading: 'Where We Celebrate Love',
    baratLabel: 'Barat Departure',
  },

  saveTheDate: {
    eyebrow: 'Save the Date',
    heading: 'Mark Your Calendar',
    text: 'Add every celebration to your phone or computer calendar with a single tap.',
    allButton: 'Add All Events to Calendar',
    hint: 'On iPhone, tap "Add All". On Android or a computer, open the downloaded file with your calendar app.',
    /** On an invitation with a single celebration (the Sangeet & Reception's, the bride's Sangeet, or the bride's Wedding). */
    single: {
      text: 'Add the celebration to your phone or computer calendar with a single tap.',
      button: 'Add to Calendar',
      hint: 'On iPhone, tap "Add to Calendar". On Android or a computer, open the downloaded file with your calendar app.',
    },
  },

  rsvp: {
    eyebrow: 'RSVP',
    heading: 'We Would Love to Celebrate With You',
    text: 'Your presence will make our celebration even more special. Please let us know if you can join us.',
    successAccept: 'Your RSVP has been received. We cannot wait to celebrate with you in Udaipur!',
    successDecline: 'We will miss you dearly. Thank you for your love and blessings — you will be in our hearts.',
  },

  /** The RSVP page (names, family blessings and contacts) — details in `invitationSides`. */
  rsvpCard: {
    heading: 'R.S.V.P.',
    blessings: 'With love and blessings of',
    /** Closes a family's list of members, e.g. "& All Dhing Family". */
    allOf: (family: string) => `& All ${family}`,
    contacts: 'For any queries, please reach out to',
  },

  closing: {
    eyebrow: 'Thank You',
    signoff: 'With Love,',
    message:
      'Your love, blessings and presence mean the world to us. We cannot wait to celebrate these beautiful moments with you and create memories that will last a lifetime.',
  },

  /** `names` is the couple in the invitation's order, e.g. "Steffi & Monil" on the bride's; `dates` the invitation's, e.g. "23 – 24 January 2027". */
  share: {
    title: (names: string) => `${names} · Wedding Invitation`,
    text: (names: string, dates: string) => `You are warmly invited to celebrate the wedding of ${names} on ${dates} in Udaipur.`,
  },
};
