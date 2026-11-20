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

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (isLoopbackHost(url.hostname)) return null;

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

/** Visitor-local hosts must not become an embed origin. */
function isLoopbackHost(hostname: string): boolean {
  let host = hostname.toLowerCase();
  if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1);
  if (host.endsWith('.')) host = host.slice(0, -1);

  if (host === 'localhost' || host === '::1' || host === '0.0.0.0') return true;

  const ipv4 = parseIpv4(host);
  if (ipv4) return ipv4[0] === 127;

  if (host.startsWith('::ffff:')) {
    const mapped = parseIpv4(host.slice('::ffff:'.length)) ?? parseMappedIpv4(host.slice('::ffff:'.length));
    if (mapped) return mapped[0] === 127 || mapped.every((octet) => octet === 0);
  }

  return false;
}

function parseIpv4(host: string): number[] | null {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!match) return null;
  const octets = match.slice(1).map((part) => Number(part));
  if (octets.some((octet) => octet > 255)) return null;
  return octets;
}

/** Node rewrites `::ffff:127.0.0.1` to `::ffff:7f00:1`. */
function parseMappedIpv4(value: string): number[] | null {
  const parts = value.split(':');
  if (parts.length === 1) {
    if (!/^[0-9a-f]{1,8}$/.test(value)) return null;
    const packed = Number.parseInt(value, 16);
    return [(packed >>> 24) & 255, (packed >>> 16) & 255, (packed >>> 8) & 255, packed & 255];
  }
  if (parts.length !== 2 || parts.some((part) => !/^[0-9a-f]{1,4}$/.test(part))) return null;
  const high = Number.parseInt(parts[0], 16);
  const low = Number.parseInt(parts[1], 16);
  return [(high >>> 8) & 255, high & 255, (low >>> 8) & 255, low & 255];
}
