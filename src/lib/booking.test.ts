import { describe, expect, it } from 'vitest';
import { parseBookingUrl } from './booking';

const PILOT = 'https://booking.example.com/real-elite/free-estimate-visit';

describe('parseBookingUrl', () => {
  it('returns null when the flag is missing or blank', () => {
    expect(parseBookingUrl(undefined)).toBeNull();
    expect(parseBookingUrl(null)).toBeNull();
    expect(parseBookingUrl('')).toBeNull();
    expect(parseBookingUrl('   ')).toBeNull();
  });

  it('splits the Cal.diy event URL into origin, link, and embed script', () => {
    expect(parseBookingUrl(PILOT)).toEqual({
      origin: 'https://booking.example.com',
      calLink: 'real-elite/free-estimate-visit',
      embedJsUrl: 'https://booking.example.com/embed/embed.js',
    });
  });

  it('accepts https and ignores a trailing slash or query', () => {
    expect(
      parseBookingUrl('https://booking.example.com/real-elite/free-estimate-visit/?overlayCalendar=true'),
    ).toEqual({
      origin: 'https://booking.example.com',
      calLink: 'real-elite/free-estimate-visit',
      embedJsUrl: 'https://booking.example.com/embed/embed.js',
    });
  });

  it('rejects values that are not an event link', () => {
    expect(parseBookingUrl('not a url')).toBeNull();
    expect(parseBookingUrl('/real-elite/free-estimate-visit')).toBeNull();
    expect(parseBookingUrl('javascript:alert(1)')).toBeNull();
    expect(parseBookingUrl('https://booking.example.com')).toBeNull();
    expect(parseBookingUrl('https://booking.example.com/real-elite')).toBeNull();
  });
});

  it('rejects insecure, local and credential-bearing origins', () => {
    for (const host of ['http://booking.example.com', 'https://calendar.local', 'https://calendar', 'https://user:pass@booking.example.com']) {
      expect(parseBookingUrl(`${host}/real-elite/visit`)).toBeNull();
    }
  });

  it('rejects trailing-dot, wildcard, IP and reserved-suffix hosts', () => {
    for (const host of [
      'https://localhost.',
      'https://calendar.local.',
      'https://booking.example.com.',
      'https://*.example.com',
      'https://127.0.0.1',
      'https://[::1]',
      'https://calendar.internal',
      'https://calendar.localhost',
      'https://bad_host.example.com',
    ]) {
      expect(parseBookingUrl(`${host}/real-elite/visit`)).toBeNull();
    }
  });
