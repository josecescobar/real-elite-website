/**
 * Resolves what the in-article LocalProjectCTA shows on a permit guide or a
 * blog post: the place named in the headline, the one contextual service link,
 * and the one Google review.
 *
 * Everything here is derived from data the site already publishes. Links are
 * built only from CONTENT keys, active service areas, and service pillars, so
 * a combo that is retired or was never published cannot be linked. The built
 * link test (tests/built-links.test.ts) checks the rendered result.
 */

import { ALL_SERVICE_AREAS, SERVICES, servicePillarHref } from '@/lib/constants';
import { getPermitGuide, type CountyPermitGuide } from '@/lib/permit-guides';
import type { BlogPostMeta } from '@/lib/blog';
import { getAllReviews, selectReviewsForPage, type Review } from '@/lib/reviews';
import { CONTENT } from '@/lib/service-city-content';

/** Where the free-site-visit form lives. Same destination the article CTAs use. */
export const LOCAL_CTA_FORM_HREF = '/contact#estimate';

export type LocalCtaLink = { href: string; label: string };

export type LocalProjectCtaData = {
  /** Place or region named in the visit offer. */
  areaLabel: string;
  contextLink: LocalCtaLink;
  serviceGroups?: { place: string; links: LocalCtaLink[] }[];
  /** A published Google review that matches this page's kind of work, or null. */
  review: Review | null;
};

const areaBySlug = new Map(ALL_SERVICE_AREAS.map((area) => [area.slug, area]));
const serviceBySlug = new Map<string, (typeof SERVICES)[number]>(SERVICES.map((s) => [s.slug, s]));

function placeName(areaSlug: string): string | null {
  const area = areaBySlug.get(areaSlug);
  if (!area) return null;
  return area.kind === 'region' ? area.city : `${area.city}, ${area.state}`;
}

/** The published service+area page for this pair, or null. */
function comboLink(serviceSlug: string, areaSlug: string): LocalCtaLink | null {
  if (!(`${serviceSlug}-${areaSlug}` in CONTENT)) return null;
  const service = serviceBySlug.get(serviceSlug);
  const place = placeName(areaSlug);
  if (!service || !place) return null;
  return { href: `/services/${serviceSlug}/${areaSlug}`, label: `${service.title} in ${place}` };
}

function pillarLink(serviceSlug: string): LocalCtaLink | null {
  const service = serviceBySlug.get(serviceSlug);
  if (!service) return null;
  return { href: servicePillarHref(serviceSlug), label: service.title };
}

function areaLink(areaSlug: string): LocalCtaLink | null {
  const place = placeName(areaSlug);
  if (!place) return null;
  return { href: `/service-areas/${areaSlug}`, label: `Our work in ${place}` };
}

const SERVICES_INDEX: LocalCtaLink = { href: '/services', label: 'All remodeling services' };

/**
 * Most specific existing page first: service + place, then the place, then
 * the service pillar, then the services index.
 */
function resolveContextLink(serviceSlugs: readonly string[], areaSlugs: readonly string[]): LocalCtaLink {
  for (const areaSlug of areaSlugs) {
    for (const serviceSlug of serviceSlugs) {
      const link = comboLink(serviceSlug, areaSlug);
      if (link) return link;
    }
  }
  if (serviceSlugs.length === 0) {
    for (const areaSlug of areaSlugs) {
      const link = areaLink(areaSlug);
      if (link) return link;
    }
  }
  for (const serviceSlug of serviceSlugs) {
    const link = pillarLink(serviceSlug);
    if (link) return link;
  }
  for (const areaSlug of areaSlugs) {
    const link = areaLink(areaSlug);
    if (link) return link;
  }
  return SERVICES_INDEX;
}

/* -------------------------------------------------------------------------- */
/*  Review                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * One published Google review, or null.
 *
 * `getAllReviews()` already holds only reviews with recorded publication
 * evidence; this keeps the Google rows that were checked against the live
 * profile, then applies the site's own page-matching rule (reviews/match.ts):
 * the same service, or the same interior/outdoor family. A wrong quote is
 * worse than no quote, so a page with no matching review gets null and the
 * component shows the verified Google rating line instead. Among matches, a
 * review from one of the page's own towns comes first.
 */
export function googleReviewFor(serviceSlug: string | undefined, areaSlugs: readonly string[]): Review | null {
  if (!serviceSlug) return null;
  const google = getAllReviews().filter((r) => r.source === 'google' && r.verified);
  const matched = selectReviewsForPage(google, { serviceSlug });
  return matched.find((r) => r.citySlug && areaSlugs.includes(r.citySlug)) ?? matched[0] ?? null;
}

/* -------------------------------------------------------------------------- */
/*  Permit guides                                                             */
/* -------------------------------------------------------------------------- */

/** County guides own the jurisdiction mapping, including independent cities.
 * Group local pages by place so a homeowner can find their town first.
 * If there are no local pages, keep the published service pillars instead. */
function guideServices(guide: CountyPermitGuide) {
  const groups = [...new Set([guide.slug, ...guide.areaSlugs])].flatMap((slug) => {
    const place = placeName(slug);
    if (!place) return [];
    const links = SERVICES.flatMap((service) => {
      const link = comboLink(service.slug, slug);
      return link ? [{ href: link.href, label: service.title }] : [];
    });
    return links.length ? [{ place, links }] : [];
  });
  if (groups.length) return groups;

  const services = new Set(guide.jobs.map((job) => job.service));
  const links = SERVICES.filter((service) => services.has(service.slug)).map((service) => ({
    href: servicePillarHref(service.slug),
    label: service.title,
  }));
  return [{ place: 'Our services', links }];
}

export function localCtaForPermitGuide(guide: CountyPermitGuide): LocalProjectCtaData {
  const serviceSlugs = [...new Set(guide.jobs.map((j) => j.service).filter((s): s is string => Boolean(s)))];
  // The county's own page first when it has one, then the guide's towns.
  const areaSlugs = [guide.slug, ...guide.areaSlugs].filter((slug) => areaBySlug.has(slug));

  const contextLink = resolveContextLink(serviceSlugs, areaSlugs);

  const linkedService = contextLink.href.match(/^\/services\/([a-z-]+)/)?.[1];
  return {
    areaLabel: guide.county,
    serviceGroups: guideServices(guide),
    contextLink,
    review: googleReviewFor(linkedService ?? serviceSlugs[0], areaSlugs),
  };
}

/* -------------------------------------------------------------------------- */
/*  Blog posts                                                                */
/* -------------------------------------------------------------------------- */

type PostArea = {
  match: string;
  label: string;
  areas: readonly string[];
  guides?: readonly string[];
};

/** First match on the post slug wins, so the specific rows sit above `loudoun`. */
const POST_AREAS: readonly PostArea[] = [
  { match: 'brambleton-lansdowne-ashburn-farm', guides: ['loudoun-county-va'], label: 'Brambleton, Lansdowne or Ashburn Farm', areas: ['brambleton-va', 'lansdowne-va', 'ashburn-va', 'loudoun-county-va'] },
  { match: 'ashburn-leesburg', guides: ['loudoun-county-va'], label: 'Ashburn or Leesburg', areas: ['ashburn-va', 'leesburg-va', 'loudoun-county-va'] },
  { match: 'loudoun-northern-virginia', label: 'Loudoun County or Northern Virginia', areas: ['loudoun-county-va', 'northern-virginia'] },
  { match: 'loudoun', guides: ['loudoun-county-va'], label: 'Loudoun County', areas: ['loudoun-county-va', 'leesburg-va', 'ashburn-va'] },
  { match: 'fairfax-county', guides: ['fairfax-county-va'], label: 'Fairfax County', areas: ['fairfax-county-va', 'northern-virginia', 'fairfax-va'] },
  { match: 'montgomery-county', guides: ['montgomery-county-md'], label: 'Montgomery County', areas: ['montgomery-county-md', 'bethesda-md', 'rockville-md'] },
  { match: 'frederick-md', guides: ['frederick-county-md'], label: 'Frederick, MD', areas: ['frederick-md'] },
  { match: 'berkeley-jefferson', guides: ['berkeley-county-wv', 'jefferson-county-wv'], label: 'Berkeley or Jefferson County', areas: ['martinsburg-wv', 'charles-town-wv'] },
  { match: 'eastern-panhandle', label: 'the Eastern Panhandle', areas: ['martinsburg-wv', 'charles-town-wv'] },
  { match: 'wv-md-va', label: 'West Virginia, Virginia, Maryland or nearby Pennsylvania', areas: [] },
  { match: 'west-virginia', label: 'West Virginia', areas: ['martinsburg-wv', 'charles-town-wv'] },
  { match: 'contractor-wv', label: 'West Virginia', areas: ['martinsburg-wv', 'charles-town-wv'] },
];

const DEFAULT_POST_AREA: PostArea = {
  match: '',
  label: 'West Virginia, Virginia, Maryland or nearby Pennsylvania',
  areas: [],
};

/** Slug keyword → service. The keyword that appears earliest in the slug wins. */
const POST_SERVICE_KEYWORDS: readonly (readonly [string, string])[] = [
  ['roof', 'roofing'],
  ['shingle', 'roofing'],
  ['driveway', 'paving'],
  ['paving', 'paving'],
  ['basement', 'basements'],
  ['egress', 'basements'],
  ['kitchen', 'kitchens'],
  ['bathroom', 'bathrooms'],
  ['shower', 'bathrooms'],
  ['addition', 'additions'],
  ['in-law', 'additions'],
  ['outdoor-living', 'outdoor-living'],
  ['patio', 'outdoor-living'],
  ['deck', 'decks'],
  ['siding', 'siding'],
  ['exterior', 'exterior-repairs'],
  ['handyman', 'handyman'],
  ['whole-home', 'remodeling'],
  ['flooring', 'remodeling'],
  ['primary-suite', 'remodeling'],
  ['remodel', 'remodeling'],
];

export function serviceSlugForPost(slug: string): string | undefined {
  let best: { index: number; service: string } | undefined;
  for (const [keyword, service] of POST_SERVICE_KEYWORDS) {
    const index = slug.indexOf(keyword);
    if (index !== -1 && (!best || index < best.index)) best = { index, service };
  }
  return best?.service;
}

export function localCtaForPost(post: Pick<BlogPostMeta, 'slug'> & Partial<Pick<BlogPostMeta, 'typeSlug'>>): LocalProjectCtaData {
  const area = POST_AREAS.find((row) => post.slug.includes(row.match)) ?? DEFAULT_POST_AREA;
  const areaSlugs = area.areas.filter((slug) => areaBySlug.has(slug));
  const serviceSlug = serviceSlugForPost(post.slug);
  const isGuide = post.typeSlug === 'permit-guide' || post.typeSlug === 'cost-guide';
  const guides = (area.guides ?? []).map(getPermitGuide).filter((g) => g !== null);
  const county = guides.length === 1 ? guides[0].county : undefined;
  return {
    areaLabel: isGuide && county ? county : area.label,
    serviceGroups: post.typeSlug === 'permit-guide' ? guides.flatMap(guideServices) : undefined,
    contextLink: resolveContextLink(serviceSlug ? [serviceSlug] : [], areaSlugs),
    review: googleReviewFor(serviceSlug, areaSlugs),
  };
}
