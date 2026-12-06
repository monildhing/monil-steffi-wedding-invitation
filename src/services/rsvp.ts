/**
 * RSVP service — validation and submission to Google Sheets via a Google Apps
 * Script web app (see google-apps-script/Code.gs and the README).
 *
 * The request is a plain form-encoded POST, which browsers send without a CORS
 * pre-flight, so it works with Apps Script web apps. No credentials are needed
 * or exposed: the script runs as the sheet owner and only appends rows.
 */
import { rsvpSettings, type InvitationSideId } from '../config/wedding';

export type Attendance = 'accept' | 'decline';

export const attendanceLabels: Record<Attendance, string> = {
  accept: 'Joyfully Accept',
  decline: 'Regretfully Decline',
};

export interface RsvpFormValues {
  name: string;
  attendance: Attendance | '';
  guests: number;
  message: string;
  /** Honeypot: real guests never see or fill this field. */
  website: string;
}

export interface RsvpPayload {
  name: string;
  attendance: Attendance;
  guests: number;
  message: string;
  website: string;
}

export type RsvpErrors = Partial<Record<'name' | 'attendance' | 'guests' | 'message', string>>;

export function validateRsvp(
  values: RsvpFormValues,
): { ok: true; payload: RsvpPayload } | { ok: false; errors: RsvpErrors } {
  const errors: RsvpErrors = {};
  const name = values.name.replace(/\s+/g, ' ').trim();
  const message = values.message.trim();

  if (name.length < 2) errors.name = 'Please enter your name.';
  else if (name.length > rsvpSettings.maxNameLength) errors.name = `Please keep your name under ${rsvpSettings.maxNameLength} characters.`;

  if (values.attendance !== 'accept' && values.attendance !== 'decline') {
    errors.attendance = 'Please let us know if you will be joining us.';
  }

  if (values.attendance === 'accept') {
    const guests = Number(values.guests);
    if (!Number.isInteger(guests) || guests < 1) errors.guests = 'Please tell us how many guests will attend.';
    else if (guests > rsvpSettings.maxGuests) errors.guests = `For more than ${rsvpSettings.maxGuests} guests, please contact the family directly.`;
  }

  if (message.length > rsvpSettings.maxMessageLength) {
    errors.message = `Please keep your wishes under ${rsvpSettings.maxMessageLength} characters.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  const attendance = values.attendance as Attendance;
  return {
    ok: true,
    payload: {
      name,
      attendance,
      guests: attendance === 'accept' ? Number(values.guests) : 0,
      message,
      website: values.website,
    },
  };
}

export class RsvpError extends Error {}

export interface SubmitOptions {
  endpoint: string;
  demo: boolean;
  /** Which invitation the guest is replying from. Default: the groom's. */
  side?: InvitationSideId;
  timeoutMs?: number;
}

const DEMO_STORAGE_KEY = 'ms-wedding-demo-rsvps';

/** Submit an RSVP. Resolves when the response is safely stored. */
export async function submitRsvp(payload: RsvpPayload, { endpoint, demo, side = 'groom', timeoutMs = 20_000 }: SubmitOptions): Promise<void> {
  if (demo) {
    await new Promise((resolve) => setTimeout(resolve, 1100));
    try {
      const saved = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) ?? '[]') as unknown[];
      saved.push({ ...payload, side, timestamp: new Date().toISOString() });
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      /* storage unavailable (private mode) — demo still succeeds */
    }
    return;
  }

  if (!endpoint) {
    throw new RsvpError('Online RSVP is not available just yet. Please reply to the family directly — we would love to hear from you!');
  }

  const body = new URLSearchParams({
    name: payload.name,
    attendance: payload.attendance,
    attendanceLabel: attendanceLabels[payload.attendance],
    guests: String(payload.guests),
    message: payload.message,
    website: payload.website,
    // Which invitation the guest replied from; the sheet's "Invited By" column.
    side,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetch(endpoint, { method: 'POST', body, redirect: 'follow', signal: controller.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new RsvpError('The connection is taking too long. Please check your internet and try again.');
    }
    throw new RsvpError('We could not reach the RSVP service. Please check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) throw new RsvpError('Something went wrong while sending your RSVP. Please try again in a moment.');

  let result: { result?: string; error?: string } | null = null;
  try {
    result = (await response.json()) as { result?: string; error?: string };
  } catch {
    throw new RsvpError('We received an unexpected reply from the RSVP service. Please try again.');
  }
  if (result?.result !== 'success') {
    throw new RsvpError(result?.error || 'Your RSVP could not be saved. Please try again.');
  }
}
