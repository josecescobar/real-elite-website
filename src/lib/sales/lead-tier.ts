import { lookupMultiCountyTown, lookupServedCounty } from '../county-lookup-served';
import { classifyGeo, normalizeZip, type GeoTier } from './geo';
import { scoreLead } from './score';

/**
 * A/B/C tier for web form leads. Owner-facing label only: it is never shown
 * to or sent to the customer, and it never gates delivery.
 *
 * Built on the existing `scoreLead` scorer (src/lib/sales/score.ts). The form
 * collects budget and timeline as option labels, so this file turns those
 * labels into the inputs the scorer already understands.
 *
 * Thresholds (see tierForScore):
 *   A  score >= 70, or a stated budget of $200K+ inside the service area
 *   B  score >= 50, or a stated budget of $100K+ inside the service area
 *   C  everything else
 * The budget floors keep a large job in a money county from landing in C
 * because the scorer's geography table treats some of those ZIPs as adjacent.
 */
export type LeadTier = 'A' | 'B' | 'C';

export type LeadTierInput = {
  service?: string | null;
  message?: string | null;
  zip?: string | null;
  town?: string | null;
  budgetRange?: string | null;
  timeline?: string | null;
};

export type LeadTierResult = {
  tier: LeadTier;
  score: number;
  /** Short owner-facing note. Internal only; not placed in the email. */
  reason: string;
};

export const TIER_A_MIN_SCORE = 70;
export const TIER_B_MIN_SCORE = 50;
export const TIER_A_BUDGET_FLOOR = 200_000;
export const TIER_B_BUDGET_FLOOR = 100_000;

export function tierForScore(score: number): LeadTier {
  if (score >= TIER_A_MIN_SCORE) return 'A';
  if (score >= TIER_B_MIN_SCORE) return 'B';
  return 'C';
}

/** Lower bound of a budget label in dollars, e.g. "$100K – $200K" -> 100000. */
export function budgetLowerBoundDollars(label: string | null | undefined): number | null {
  if (!label) return null;
  const text = label.toLowerCase();
  const match = text.match(/\$\s*(\d+(?:\.\d+)?)\s*(k|m)?/);
  if (!match) return null;
  const n = Number(match[1]);
  if (!Number.isFinite(n)) return null;
  const unit = match[2] === 'm' ? 1_000_000 : match[2] === 'k' ? 1_000 : 1;
  const dollars = n * unit;
  // "Under $50K" has no real floor.
  if (/\bunder\b/.test(text)) return 0;
  return dollars;
}

/** Map a timeline label onto the urgency words the scorer reads. */
function urgencyFor(timeline: string | null | undefined): string | undefined {
  if (!timeline) return undefined;
  const t = timeline.toLowerCase();
  if (/(as soon as possible|asap|within a month)/.test(t)) return 'asap';
  if (/(1.3 months|3.6 months)/.test(t)) return '1-3 month';
  if (/(6.12 months|6\+ months|12\+ months|exploring)/.test(t)) return 'flexible';
  return undefined;
}

/**
 * Resolve the geography tier the scorer should use. The scorer's own ZIP table
 * is narrow, so served areas it does not know (Howard and Montgomery MD,
 * Arlington, Franklin County PA, towns that span counties such as Mount Airy
 * and Woodbine) would get zero geography points. Anything the site's own
 * served-area data recognises is lifted to at least "adjacent", the same credit
 * the scorer already gives Ellicott City 21042.
 */
function resolveGeoTier(zip: string | null, town: string | null | undefined): GeoTier {
  const base = classifyGeo({ zip, city: town }).tier;
  if (base !== 'out_of_area') return base;
  const served =
    lookupServedCounty({ zip: zip ?? undefined, town: town ?? undefined }) !== 'unknown' ||
    lookupMultiCountyTown({ town: town ?? undefined }) !== null;
  return served ? 'adjacent' : 'out_of_area';
}

export function scoreWebLead(input: LeadTierInput): LeadTierResult {
  const floor = budgetLowerBoundDollars(input.budgetRange);
  const zip = normalizeZip(input.zip);
  const geoTier = resolveGeoTier(zip, input.town);

  const { score } = scoreLead({
    zip,
    city: input.town,
    geoTier,
    projectType: input.service,
    message: input.message,
    // "Under" bands carry a floor of 0; give the scorer a small positive value
    // so they read as a stated, small budget.
    estimatedValueCents: floor === null ? undefined : floor > 0 ? floor * 100 : 100_000,
    urgency: urgencyFor(input.timeline),
  });

  const inArea = geoTier !== 'out_of_area';
  let tier = tierForScore(score);
  if (inArea && floor !== null) {
    if (floor >= TIER_A_BUDGET_FLOOR) tier = 'A';
    else if (floor >= TIER_B_BUDGET_FLOOR && tier === 'C') tier = 'B';
  }

  const reason = [
    input.budgetRange ? `Budget ${input.budgetRange}` : null,
    input.timeline ? input.timeline : null,
    zip ? `ZIP ${zip}` : input.town ? input.town : null,
    !inArea ? 'outside usual area' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return { tier, score, reason };
}

/**
 * Never throws. A scoring bug must not slow or block a lead, so any failure
 * falls back to no tier.
 */
export function safeScoreWebLead(input: LeadTierInput): LeadTierResult | null {
  try {
    return scoreWebLead(input);
  } catch {
    // Log a fixed string only; never read the exception (its message getter
    // can itself throw, and it may carry customer text).
    console.error('lead tier scoring failed');
    return null;
  }
}
