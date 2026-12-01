/**
 * Honest proof for service+city pages that have none of their own.
 *
 * Most service+city pages are set to show only photos tagged to their own
 * town, and most towns have no tagged photo yet. Those pages rendered no
 * picture at all, and many showed only a generic one-line review.
 *
 * This fills the gap without claiming anything new:
 *
 * - PHOTO: one real Real Elite job photo of the same service, captioned with
 *   where the job actually was ("A Real Elite deck project in Virginia").
 *   The place comes from the photo's own location record and is never the
 *   page's town unless the record says so. A service with no located real
 *   photo gets nothing. No stock, ever.
 * - REVIEW: one published Google review, exactly as stored in
 *   src/lib/reviews/data.ts. Same service first, then the same service
 *   family, then the same state, then any.
 *
 * The choice is fixed by the data (no randomness, no dates), and neighbouring
 * pages get different picks whenever more than one is available.
 */
import {
  ALL_SERVICE_AREAS,
  GALLERY_IMAGES,
  SERVICES,
  getServiceArea,
  type AreaState,
} from '@/lib/constants';
import { CONTENT } from '@/lib/service-city-content';
import {
  proofPhotosForService,
  proofPhotosForTown,
  proofReviewsFor,
  type ProofPhoto,
} from '@/lib/proof-package';
import { getAllReviews, isRoofQuote, type Review } from '@/lib/reviews';
import { sameFamily } from '@/lib/reviews/match';
import { isVerifiedWorkImage } from '@/lib/stock-images';

/* -------------------------------------------------------------------------- */
/*  Located photos                                                            */
/* -------------------------------------------------------------------------- */

export type LocatedPhoto = {
  src: string;
  alt: string;
  /** Gallery category, e.g. "Decks". */
  category: string;
  state: AreaState;
  /** Set only when the job's town is on record. */
  citySlug?: string;
};

/**
 * Real job photos that are published on service pages but are not on the
 * /projects photo wall, with the location recorded for them in
 * docs/PROJECT-PHOTO-SOURCES-2026-09-27.md (EXIF GPS matched to the job
 * folder). Same jobs as the gallery rows they sit beside.
 */
export const EXTRA_LOCATED_PHOTOS: readonly LocatedPhoto[] = [
  // Primary-bath remodel, Frederick, MD.
  { src: '/images/work/bath-primary-shower-and-vanity.webp', alt: 'Primary bath with walk-in tile shower beside a quartz-topped navy vanity', category: 'Bathrooms', state: 'MD', citySlug: 'frederick-md' },
  { src: '/images/work/bath-primary-navy-vanity.webp', alt: 'Navy shaker vanity with matte black pulls and a quartz top', category: 'Bathrooms', state: 'MD', citySlug: 'frederick-md' },
  // Composite deck, Fairfax County, VA. The gallery tags this job by state only, so this row does too.
  { src: '/images/work/deck-composite-night-stairs.webp', alt: 'Deck stair and railings lit by post-cap lights at night', category: 'Decks', state: 'VA' },
];

/**
 * Gallery photos kept OUT of the fallback, with the reason.
 *
 * docs/PROJECT-PHOTO-SOURCES-2026-09-27.md records the Bethesda job as
 * interior painting in a builder's new townhouse: "The kitchen and bathrooms
 * are the builder's, not ours." These photos were added to the gallery later.
 * Until Jose confirms what Real Elite built there, this module does not put
 * "A Real Elite kitchen project" under them on pages that have no other photo.
 * Remove a row here once it is confirmed.
 */
export const HELD_FROM_FALLBACK: Readonly<Record<string, string>> = {
  '/images/work/bath-bethesda-chevron-shower.jpg': 'Bethesda scope unconfirmed (photo-sources doc says painting only).',
  '/images/work/kitchen-bethesda-waterfall-island.jpg': 'Bethesda scope unconfirmed (photo-sources doc says painting only).',
  '/images/work/living-bethesda-lvp-fireplace.jpg': 'Bethesda scope unconfirmed (photo-sources doc says painting only).',
};

type ServicePhotoRule = {
  /** Gallery categories that are this service. */
  categories: readonly string[];
  /** The work named in the caption: "A Real Elite ___ project in <place>". */
  subject: string;
  /** Narrows a shared category to the photos that really show this service. */
  only?: (photo: LocatedPhoto) => boolean;
};

/**
 * Which real photos count as "the same service".
 *
 * Outdoor living (screened porches, covered patios, pergolas) is deliberately
 * NOT mapped to deck photos: a deck is a different service, and there is no
 * real porch, patio or pergola photo yet. Basements and additions have no
 * located finished photo either. Adding a gallery row in one of those
 * categories turns the fallback on for that service with no change here.
 */
const SERVICE_PHOTO_RULES: Readonly<Record<string, ServicePhotoRule>> = {
  kitchens: { categories: ['Kitchens'], subject: 'kitchen' },
  bathrooms: { categories: ['Bathrooms'], subject: 'bathroom' },
  basements: { categories: ['Basements'], subject: 'basement' },
  additions: { categories: ['Additions'], subject: 'home addition' },
  remodeling: { categories: ['Remodeling'], subject: 'remodeling' },
  decks: { categories: ['Decks'], subject: 'deck' },
  'outdoor-living': { categories: ['Outdoor Living'], subject: 'outdoor living' },
  stairs: {
    categories: ['Stairs', 'Decks'],
    subject: 'deck stair and railing',
    only: (photo) => photo.category === 'Stairs' || /\bstairs?\b/i.test(photo.alt),
  },
  roofing: { categories: ['Roofing'], subject: 'roofing' },
  siding: { categories: ['Exterior'], subject: 'exterior' },
};

/** A narrower subject for a photo that shows part of a room, not the whole job. */
const SUBJECT_BY_SRC: Readonly<Record<string, string>> = {
  '/images/work/backsplash-falling-waters-range.jpg': 'kitchen backsplash',
  '/images/work/backsplash-falling-waters-after.jpg': 'kitchen backsplash',
};

const STATE_NAME: Record<AreaState, string> = {
  WV: 'West Virginia',
  VA: 'Virginia',
  MD: 'Maryland',
  PA: 'Pennsylvania',
};

/** Every real photo with a recorded location: gallery rows first, then the extras. */
export function locatedPhotos(): LocatedPhoto[] {
  const seen = new Set<string>();
  const out: LocatedPhoto[] = [];
  const rows = [
    ...GALLERY_IMAGES.map((img) => ({ ...img })),
    ...EXTRA_LOCATED_PHOTOS,
  ];
  for (const row of rows) {
    if (!row.state || seen.has(row.src)) continue;
    if (row.src in HELD_FROM_FALLBACK || !isVerifiedWorkImage(row.src)) continue;
    seen.add(row.src);
    out.push({
      src: row.src,
      alt: row.alt,
      category: row.category,
      state: row.state,
      ...(row.citySlug ? { citySlug: row.citySlug } : {}),
    });
  }
  return out;
}

/** Located real photos of this service. Empty means the page shows no photo. */
export function locatedPhotosForService(serviceSlug: string): LocatedPhoto[] {
  const rule = SERVICE_PHOTO_RULES[serviceSlug];
  if (!rule) return [];
  return locatedPhotos().filter(
    (photo) => rule.categories.includes(photo.category) && (!rule.only || rule.only(photo)),
  );
}

/**
 * Where the photo was taken, from its record: the town when one is recorded,
 * otherwise the state. Never derived from the page.
 */
export function photoPlace(photo: Pick<LocatedPhoto, 'state' | 'citySlug'>): string {
  const area = photo.citySlug ? getServiceArea(photo.citySlug) : null;
  if (area && area.state === photo.state) return `${area.city}, ${area.state}`;
  return STATE_NAME[photo.state];
}

export type FallbackPhoto = ProofPhoto & {
  /** The place named in the caption. */
  place: string;
  state: AreaState;
  citySlug?: string;
};

function toFallbackPhoto(serviceSlug: string, photo: LocatedPhoto): FallbackPhoto {
  const subject = SUBJECT_BY_SRC[photo.src] ?? SERVICE_PHOTO_RULES[serviceSlug].subject;
  const place = photoPlace(photo);
  return {
    src: photo.src,
    alt: photo.alt,
    caption: `A Real Elite ${subject} project in ${place}`,
    place,
    state: photo.state,
    ...(photo.citySlug ? { citySlug: photo.citySlug } : {}),
  };
}

/* -------------------------------------------------------------------------- */
/*  What a page already has                                                   */
/* -------------------------------------------------------------------------- */

type ComboContent = { townTaggedPhotosOnly?: boolean };

function comboContent(serviceSlug: string, citySlug: string): ComboContent | undefined {
  return (CONTENT as Record<string, ComboContent>)[`${serviceSlug}-${citySlug}`];
}

/** The photos a service+city page shows of its own. The page reads this too. */
export function ownProofPhotosFor(serviceSlug: string, citySlug: string): ProofPhoto[] {
  return comboContent(serviceSlug, citySlug)?.townTaggedPhotosOnly
    ? proofPhotosForTown(citySlug)
    : proofPhotosForService(serviceSlug, serviceSlug === 'decks' ? 8 : 6);
}

/** The reviews a service+city page shows of its own. The page reads this too. */
export function ownProofReviewsFor(serviceSlug: string, citySlug: string): Review[] {
  return proofReviewsFor({ serviceSlug, citySlug });
}

/**
 * True when none of the page's own reviews is about a service: the list is
 * empty, or holds only the general fallback ("easy to schedule with").
 */
export function lacksMatchingReview(reviews: readonly Review[]): boolean {
  return reviews.every((review) => !review.serviceSlug && !isRoofQuote(review));
}

/* -------------------------------------------------------------------------- */
/*  Google review candidates                                                  */
/* -------------------------------------------------------------------------- */

function reviewState(review: Review): AreaState | null {
  return review.citySlug ? (getServiceArea(review.citySlug)?.state ?? null) : null;
}

/**
 * The published Google reviews this page may fall back to, best tier only:
 * same service, else same family, else same state, else any. Inside a
 * service or family tier, reviews from the page's state come first when
 * there are any. A roof quote never lands on a page that is not roofing.
 */
export function googleFallbackCandidates(serviceSlug: string, citySlug: string): Review[] {
  const google = getAllReviews().filter(
    (review) =>
      review.source === 'google' &&
      review.verified &&
      (serviceSlug === 'roofing' || !isRoofQuote(review)),
  );
  const pageState = getServiceArea(citySlug)?.state ?? null;
  const inState = (list: Review[]) => list.filter((r) => pageState && reviewState(r) === pageState);
  const preferState = (list: Review[]) => (inState(list).length > 0 ? inState(list) : list);

  const exact = google.filter((r) => r.serviceSlug === serviceSlug);
  if (exact.length > 0) return preferState(exact);
  const family = google.filter((r) => r.serviceSlug && sameFamily(serviceSlug, r.serviceSlug));
  if (family.length > 0) return preferState(family);
  return preferState(google);
}

/* -------------------------------------------------------------------------- */
/*  The plan: one deterministic pass over every published page                */
/* -------------------------------------------------------------------------- */

type Plan = {
  photos: Map<string, FallbackPhoto>;
  reviews: Map<string, Review>;
};

/**
 * Starts at a fixed rotation point, then takes the first candidate that
 * differs from the previous page of the same service and from the same
 * town's other pages. Relaxes the town rule first, then the neighbour rule.
 */
function pick<T>(
  pool: readonly T[],
  rotation: number,
  idOf: (item: T) => string,
  previous: string | undefined,
  usedInTown: ReadonlySet<string>,
): T {
  const start = rotation % pool.length;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)];
  return (
    rotated.find((item) => idOf(item) !== previous && !usedInTown.has(idOf(item))) ??
    rotated.find((item) => idOf(item) !== previous) ??
    rotated[0]
  );
}

/** Published pages in a fixed order: service catalog order, then area catalog order. */
export function publishedCombos(): { service: string; city: string }[] {
  const out: { service: string; city: string }[] = [];
  for (const service of SERVICES) {
    for (const area of ALL_SERVICE_AREAS) {
      if (`${service.slug}-${area.slug}` in CONTENT) out.push({ service: service.slug, city: area.slug });
    }
  }
  return out;
}

function buildPlan(): Plan {
  const photos = new Map<string, FallbackPhoto>();
  const reviews = new Map<string, Review>();
  const photosByTown = new Map<string, Set<string>>();
  const reviewsByTown = new Map<string, Set<string>>();
  const used = (map: Map<string, Set<string>>, town: string) => {
    let set = map.get(town);
    if (!set) map.set(town, (set = new Set()));
    return set;
  };

  let service = '';
  let photoTurn = 0;
  let reviewTurn = 0;
  let previousPhoto: string | undefined;
  let previousReview: string | undefined;

  for (const combo of publishedCombos()) {
    if (combo.service !== service) {
      service = combo.service;
      photoTurn = 0;
      reviewTurn = 0;
      previousPhoto = undefined;
      previousReview = undefined;
    }
    const key = `${combo.service}-${combo.city}`;

    if (ownProofPhotosFor(combo.service, combo.city).length === 0) {
      const pool = locatedPhotosForService(combo.service);
      if (pool.length > 0) {
        const townPhotos = used(photosByTown, combo.city);
        const chosen = pick(pool, photoTurn, (p) => p.src, previousPhoto, townPhotos);
        photos.set(key, toFallbackPhoto(combo.service, chosen));
        townPhotos.add(chosen.src);
        previousPhoto = chosen.src;
        photoTurn += 1;
      }
    }

    if (lacksMatchingReview(ownProofReviewsFor(combo.service, combo.city))) {
      const pool = googleFallbackCandidates(combo.service, combo.city);
      if (pool.length > 0) {
        const townReviews = used(reviewsByTown, combo.city);
        const chosen = pick(pool, reviewTurn, (r) => r.id, previousReview, townReviews);
        reviews.set(key, chosen);
        townReviews.add(chosen.id);
        previousReview = chosen.id;
        reviewTurn += 1;
      }
    }
  }

  return { photos, reviews };
}

let cachedPlan: Plan | null = null;
function plan(): Plan {
  return (cachedPlan ??= buildPlan());
}

/**
 * One real photo of the same service from somewhere else, for a published
 * page with no photo of its own. Null when the page has its own photos, when
 * no located real photo of the service exists, or when the page is not
 * published.
 */
export function fallbackPhotoFor(serviceSlug: string, citySlug: string): FallbackPhoto | null {
  return plan().photos.get(`${serviceSlug}-${citySlug}`) ?? null;
}

/**
 * One published Google review for a published page whose own reviews are not
 * about any service. The returned object is the stored review itself, so the
 * author, text, rating and location are exactly as published.
 */
export function fallbackReviewFor(serviceSlug: string, citySlug: string): Review | null {
  return plan().reviews.get(`${serviceSlug}-${citySlug}`) ?? null;
}
