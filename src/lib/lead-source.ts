import { lookupCounty } from './county-lookup';

/**
 * Turns a lead's first-touch attribution (captured in the browser by
 * src/lib/attribution.ts and posted with the form) into one plain line for
 * the owner email and the Job Board: which channel, and where it came from.
 *
 * This is the record of lead sources that does not depend on GA4. GA4 was
 * recording almost none of the site's traffic for weeks (CSP, found
 * 2026-11-30) and nothing here would have been affected.
 */

export type LeadSourceInput = {
  zip?: string;
  town?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  /** Referring host only, e.g. "www.google.com". */
  referrer?: string;
  landingPath?: string;
};

export type LeadChannel =
  | 'Paid'
  | 'Campaign'
  | 'AI assistant'
  | 'Organic search'
  | 'Social'
  | 'Referral'
  | 'Direct';

const PAID_MEDIUM = /^(cpc|ppc|paid|paid[-_ ]?search|paid[-_ ]?social|display|lsa|ads?)$/i;

// Checked in this order: gemini.google.com must not fall through to Google search.
const AI_HOSTS = /(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/i;
const SEARCH_HOSTS =
  /(^|\.)(google\.[a-z.]{2,6}|bing\.com|duckduckgo\.com|yahoo\.com|brave\.com|ecosia\.org|startpage\.com|yandex\.[a-z.]{2,6}|baidu\.com)$/i;
const SOCIAL_HOSTS =
  /(^|\.)(facebook\.com|instagram\.com|nextdoor\.com|linkedin\.com|lnkd\.in|tiktok\.com|youtube\.com|pinterest\.com|x\.com|twitter\.com|t\.co|reddit\.com)$/i;

export function classifyLeadSource(a: LeadSourceInput): LeadChannel {
  if (a.utmSource) return a.utmMedium && PAID_MEDIUM.test(a.utmMedium.trim()) ? 'Paid' : 'Campaign';
  const host = (a.referrer ?? '').trim().toLowerCase().replace(/:\d+$/, '');
  if (!host) return 'Direct';
  if (AI_HOSTS.test(host)) return 'AI assistant';
  if (SEARCH_HOSTS.test(host)) return 'Organic search';
  if (SOCIAL_HOSTS.test(host)) return 'Social';
  return 'Referral';
}

/**
 * One line, e.g. "Organic search (www.google.com)", "Paid: google / cpc /
 * spring" or "(direct)". Plain text: the caller escapes it for HTML.
 */
function describeChannel(a: LeadSourceInput): string {
  const channel = classifyLeadSource(a);
  if (a.utmSource) {
    return `${channel}: ${[a.utmSource, a.utmMedium, a.utmCampaign].filter(Boolean).join(' / ')}`;
  }
  if (a.referrer) return `${channel} (${a.referrer})`;
  // No referrer and no campaign tag. With a landing page the browser did
  // report in, so this is a typed URL, a bookmark or an app that hides the
  // referrer. Without one, nothing was captured at all.
  return a.landingPath ? '(direct)' : '(direct) — nothing captured in the browser';
}

export function describeLeadSource(a: LeadSourceInput): string {
  const source = describeChannel(a);
  return `${source} · County: ${lookupCounty(a)}`;
}

/**
 * The same facts as one line of text for records that have no attribution
 * columns (the Job Board summary). Null when nothing was captured.
 */
export function leadSourceNote(a: LeadSourceInput): string | null {
  if (!a.utmSource && !a.referrer && !a.landingPath) return null;
  const parts = [`Website source: ${describeLeadSource(a)}`];
  if (a.landingPath) parts.push(`Landing page: ${a.landingPath}`);
  return parts.join(' · ');
}
