/**
 * `NEXT_PUBLIC_BOOKING_URL` is the full Cal.diy event page, for example
 * https://booking.example.com/real-elite/free-estimate-visit.
 * Unset, blank, or not an event link means the booking button stays off.
 */
export type BookingTarget = {
  origin: string;
  calLink: string;
  embedJsUrl: string;
};

const DNS_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const LOCAL_SUFFIXES = ['localhost', 'local', 'internal', 'test', 'invalid', 'example', 'home', 'lan'];

function isPublicDnsHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (!host || host.length > 253 || host.endsWith('.')) return false;
  const labels = host.split('.');
  if (labels.length < 2 || !labels.every((label) => DNS_LABEL.test(label))) return false;
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,63}$/.test(tld) && !/^xn--[a-z0-9-]+$/.test(tld)) return false;
  return !LOCAL_SUFFIXES.includes(tld);
}

export function parseBookingUrl(raw: string | null | undefined): BookingTarget | null {
  if (raw == null) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' || url.username || url.password) return null;
  // Only public DNS hosts are eligible calendar origins: plain LDH labels,
  // at least two of them, an alphabetic TLD, no trailing dot, no wildcard,
  // no IP literal and no local-only suffix.
  if (!isPublicDnsHost(url.hostname)) return null;

  const segments = url.pathname
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    });

  // Cal links are at least username/event. A bare host or a username with
  // no event is not something the embed can open.
  if (segments.length < 2) return null;

  return {
    origin: url.origin,
    calLink: segments.join('/'),
    embedJsUrl: `${url.origin}/embed/embed.js`,
  };
}

/** Literal env read so Next can inline it in client bundles. */
export function bookingUrlFromEnv(): string | undefined {
  return process.env.NEXT_PUBLIC_BOOKING_URL;
}
