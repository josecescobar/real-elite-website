/**
 * Keeps personal data out of GA4. Every URL and every string parameter goes
 * through here before it reaches `gtag` (Codex review 2026-11-30, P1: a
 * landing URL such as `/?email=jane%40example.com&phone=2025550142` was sent
 * as `page_location` unchanged).
 */

export const REDACTED = '(redacted)';

/** Query keys that are attribution, never personal data. Values kept as-is. */
const KEEP_KEY = /^(utm_[a-z_]+|gclid|gbraid|wbraid|msclkid|fbclid|gad_source|srsltid)$/;

/** Query keys that name personal data. The whole parameter is dropped. */
const PII_KEYS = new Set([
  'email', 'e', 'mail', 'e-mail', 'emailaddress', 'email_address',
  'phone', 'tel', 'telephone', 'mobile', 'cell', 'phonenumber', 'phone_number',
  'name', 'first', 'last', 'firstname', 'lastname', 'first_name', 'last_name',
  'fname', 'lname', 'fullname', 'full_name',
  'address', 'addr', 'street', 'address1', 'address2', 'zip', 'zipcode', 'postal', 'postcode',
]);

const EMAIL = /[A-Z0-9._%+-]+(?:@|%40)[A-Z0-9.-]+\.[A-Z]{2,}/gi;
/** Ten or more digits, allowing the usual separators (and their encodings). */
const PHONE = /(?:\+|%2B)?(?:\(|%28)?\d(?:(?:[\s().+-]|%20|%28|%29|%2B)*\d){9,}/gi;

/** Replace anything shaped like an email address or a phone number. */
export function redactPii(text: string): string {
  return text.replace(EMAIL, REDACTED).replace(PHONE, REDACTED);
}

/**
 * A URL that is safe to send to analytics: no fragment, no personal-data
 * query parameters, and no email / phone shaped value anywhere else.
 * Attribution parameters (`utm_*`, click IDs) are kept untouched.
 * A string that will not parse loses its query and fragment entirely.
 */
export function sanitizeUrlForAnalytics(raw: string | null | undefined): string {
  if (!raw) return '';
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return redactPii(raw.split(/[?#]/, 1)[0]);
  }
  url.hash = '';
  url.username = '';
  url.password = '';

  const kept: [string, string][] = [];
  for (const [key, value] of new URLSearchParams(url.search)) {
    const k = key.toLowerCase();
    if (KEEP_KEY.test(k)) kept.push([key, value]);
    else if (PII_KEYS.has(k)) continue;
    else kept.push([redactPii(key), redactPii(value)]);
  }
  url.search = kept.length ? `?${new URLSearchParams(kept).toString()}` : '';

  let path = url.pathname;
  try {
    path = decodeURI(url.pathname);
  } catch {
    /* keep the encoded path */
  }
  const cleanPath = redactPii(path);
  if (cleanPath !== path) url.pathname = cleanPath;

  return url.toString();
}

/** True when a query string holds something the rules above would remove. */
export function queryHasPersonalData(search: string | null | undefined): boolean {
  if (!search) return false;
  for (const [key, value] of new URLSearchParams(search)) {
    const k = key.toLowerCase();
    if (KEEP_KEY.test(k)) continue;
    if (PII_KEYS.has(k)) return true;
    if (redactPii(key) !== key || redactPii(value) !== value) return true;
  }
  return false;
}

/** The same rules for a path + query such as `/contact?email=…`. */
export function sanitizePathForAnalytics(raw: string | null | undefined): string {
  if (!raw) return '';
  const clean = sanitizeUrlForAnalytics(`https://x.invalid${raw.startsWith('/') ? '' : '/'}${raw}`);
  return clean.replace(/^https:\/\/x\.invalid/, '') || '/';
}

type Params = Record<string, string | number | boolean | undefined>;

/**
 * Event parameters with every string value cleaned: URLs by the URL rules,
 * anything else by email / phone pattern.
 */
export function sanitizeEventParams<T extends Params>(params: T): T {
  const out: Params = {};
  for (const [key, value] of Object.entries(params)) {
    if (typeof value !== 'string') out[key] = value;
    else if (/^https?:\/\//i.test(value)) out[key] = sanitizeUrlForAnalytics(value);
    else if (value.startsWith('/')) out[key] = sanitizePathForAnalytics(value);
    else out[key] = redactPii(value);
  }
  return out as T;
}
