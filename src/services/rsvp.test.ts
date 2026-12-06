import { afterEach, describe, expect, it, vi } from 'vitest';
import { RsvpError, submitRsvp, validateRsvp, type RsvpFormValues } from './rsvp';

const base: RsvpFormValues = { name: 'Asha Mehta', attendance: 'accept', guests: 2, message: '', website: '' };

describe('validateRsvp', () => {
  it('accepts a complete RSVP', () => {
    const result = validateRsvp(base);
    expect(result.ok && result.payload).toEqual({ name: 'Asha Mehta', attendance: 'accept', guests: 2, message: '', website: '' });
  });

  it('requires a name and an attendance choice', () => {
    const result = validateRsvp({ ...base, name: ' ', attendance: '' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toBeTruthy();
      expect(result.errors.attendance).toBeTruthy();
    }
  });

  it('requires a guest count only when attending', () => {
    expect(validateRsvp({ ...base, guests: 0 }).ok).toBe(false);
    expect(validateRsvp({ ...base, guests: 99 }).ok).toBe(false);
    const declined = validateRsvp({ ...base, attendance: 'decline', guests: 0 });
    expect(declined.ok && declined.payload.guests).toBe(0);
  });

  it('normalises whitespace in names', () => {
    const result = validateRsvp({ ...base, name: '  Asha   Mehta ' });
    expect(result.ok && result.payload.name).toBe('Asha Mehta');
  });
});

describe('submitRsvp', () => {
  const payload = { name: 'Asha', attendance: 'accept' as const, guests: 2, message: 'Congratulations!', website: '' };
  afterEach(() => vi.unstubAllGlobals());

  it('posts form-encoded data (no CORS pre-flight) and resolves on success', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ result: 'success' }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(submitRsvp(payload, { endpoint: 'https://script.google.com/macros/s/x/exec', demo: false })).resolves.toBeUndefined();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://script.google.com/macros/s/x/exec');
    expect(init.method).toBe('POST');
    expect(init.body).toBeInstanceOf(URLSearchParams);
    expect((init.body as URLSearchParams).get('guests')).toBe('2');
    expect((init.body as URLSearchParams).get('attendanceLabel')).toBe('Joyfully Accept');
  });

  it("records which invitation the guest replied from (groom's by default)", async () => {
    const ok = () => new Response(JSON.stringify({ result: 'success' }), { status: 200 });
    const fetchMock = vi.fn().mockImplementation(async () => ok());
    vi.stubGlobal('fetch', fetchMock);
    await submitRsvp(payload, { endpoint: 'https://x', demo: false });
    await submitRsvp(payload, { endpoint: 'https://x', demo: false, side: 'bride' });
    expect((fetchMock.mock.calls[0][1].body as URLSearchParams).get('side')).toBe('groom');
    expect((fetchMock.mock.calls[1][1].body as URLSearchParams).get('side')).toBe('bride');
  });

  it('surfaces errors reported by the script', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ result: 'error', error: 'Sheet is locked' }))));
    await expect(submitRsvp(payload, { endpoint: 'https://x', demo: false })).rejects.toThrow('Sheet is locked');
  });

  it('reports network failures as a friendly RsvpError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(submitRsvp(payload, { endpoint: 'https://x', demo: false })).rejects.toBeInstanceOf(RsvpError);
  });

  it('refuses to pretend success when no endpoint is configured', async () => {
    await expect(submitRsvp(payload, { endpoint: '', demo: false })).rejects.toBeInstanceOf(RsvpError);
  });
});
