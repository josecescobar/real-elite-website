import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackEstimateStep: vi.fn(),
  trackLead: vi.fn(),
}));

const { stub } = vi.hoisted(() => {
  const stub = (name: string) => {
    const Stub = () => <div data-testid={`mock-${name}`} />;
    Stub.displayName = `Stub(${name})`;
    return Stub;
  };
  return { stub };
});

// Everything that is not the proof on the page. The photo block, the gallery
// and the reviews section are real.
vi.mock('@/components/home/PrecisionProcess', () => ({ default: stub('PrecisionProcess') }));
vi.mock('@/components/home/AssurancesBand', () => ({ default: stub('AssurancesBand') }));
vi.mock('@/components/services/StickyEstimateRail', () => ({ default: stub('StickyEstimateRail') }));
vi.mock('@/components/services/LuxuryConsultationRail', () => ({
  default: stub('LuxuryConsultationRail'),
}));
vi.mock('@/components/services/InvestmentRanges', () => ({ default: stub('InvestmentRanges') }));
vi.mock('@/components/services/RelatedGuides', () => ({ default: stub('RelatedGuides') }));
vi.mock('@/components/services/DeckPermitHoaBlock', () => ({ default: stub('DeckPermitHoaBlock') }));

import ComboPage from '@/app/services/[service]/[city]/page';
import GoogleRatingLine from '@/components/reviews/GoogleRatingLine';
import {
  ALL_SERVICE_AREAS,
  GALLERY_IMAGES,
  SOCIAL_PROOF,
  getServiceArea,
  type AreaState,
} from '@/lib/constants';
import { CONTENT } from '@/lib/service-city-content';
import { REVIEWS } from '@/lib/reviews';
import { REVIEW_DRAFTS } from '@/lib/reviews/data';
import { isVerifiedWorkImage } from '@/lib/stock-images';
import {
  EXTRA_LOCATED_PHOTOS,
  HELD_FROM_FALLBACK,
  fallbackPhotoFor,
  fallbackReviewFor,
  googleFallbackCandidates,
  lacksMatchingReview,
  locatedPhotos,
  locatedPhotosForService,
  ownProofPhotosFor,
  ownProofReviewsFor,
  photoPlace,
  publishedCombos,
} from '@/lib/proof-fallback';

const COMBOS = publishedCombos();
const STATE_NAME: Record<AreaState, string> = {
  WV: 'West Virginia',
  VA: 'Virginia',
  MD: 'Maryland',
  PA: 'Pennsylvania',
};

/** The location record for a photo, straight from the two source tables. */
function recordFor(src: string) {
  return (
    GALLERY_IMAGES.find((img) => img.src === src) ??
    EXTRA_LOCATED_PHOTOS.find((img) => img.src === src)
  );
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function renderCombo(service: string, city: string) {
  return render(await ComboPage({ params: Promise.resolve({ service, city }) }));
}

describe('proof fallback: coverage', () => {
  it('walks every published service+city page exactly once', () => {
    expect(COMBOS).toHaveLength(Object.keys(CONTENT).length);
    expect(new Set(COMBOS.map((c) => `${c.service}-${c.city}`)).size).toBe(COMBOS.length);
  });
});

describe('proof fallback: photos', () => {
  const withFallback = COMBOS.flatMap((combo) => {
    const photo = fallbackPhotoFor(combo.service, combo.city);
    return photo ? [{ ...combo, photo }] : [];
  });

  it('gives a photo to some pages, and only to pages with none of their own', () => {
    expect(withFallback.length).toBeGreaterThan(0);
    for (const { service, city } of withFallback) {
      expect(ownProofPhotosFor(service, city), `${service}-${city}`).toEqual([]);
    }
  });

  it('uses only real, located, published job photos (no stock, no held photo)', () => {
    for (const { service, city, photo } of withFallback) {
      const label = `${service}-${city} ${photo.src}`;
      const record = recordFor(photo.src);
      expect(record, label).toBeTruthy();
      expect(record?.state, label).toBeTruthy();
      expect(isVerifiedWorkImage(photo.src), label).toBe(true);
      expect(photo.src.startsWith('/images/inspiration/'), label).toBe(false);
      expect(photo.src in HELD_FROM_FALLBACK, label).toBe(false);
      expect(existsSync(join(process.cwd(), 'public', photo.src)), label).toBe(true);
      expect(photo.alt, label).toBe(record?.alt);
    }
  });

  it('captions each photo with the place on its own record, never a place taken from the page', () => {
    for (const { service, city, photo } of withFallback) {
      const label = `${service}-${city} ${photo.src}`;
      const record = recordFor(photo.src)!;
      const recordedTown = record.citySlug ? getServiceArea(record.citySlug) : null;
      const expectedPlace = recordedTown
        ? `${recordedTown.city}, ${recordedTown.state}`
        : STATE_NAME[record.state!];
      expect(photo.place, label).toBe(expectedPlace);
      expect(photo.caption, label).toMatch(
        new RegExp(`^A Real Elite [a-z ]+ project in ${escapeRegExp(expectedPlace)}$`),
      );
    }
  });

  it('never names the page\'s own town in a caption unless the photo is recorded there', () => {
    for (const { service, city, photo } of withFallback) {
      const label = `${service}-${city} ${photo.src}`;
      const page = ALL_SERVICE_AREAS.find((area) => area.slug === city)!;
      const record = recordFor(photo.src)!;
      if (record.citySlug === city) continue;
      expect(photo.caption, label).not.toMatch(
        new RegExp(`\\b${escapeRegExp(page.city)}\\b(?! County)`, 'i'),
      );
      expect(photo.citySlug, label).not.toBe(city);
    }
  });

  it('never names any town in a caption for a photo recorded by state only', () => {
    const towns = ALL_SERVICE_AREAS.filter((area) => area.kind !== 'region').map((area) => area.city);
    for (const photo of locatedPhotos().filter((p) => !p.citySlug)) {
      const place = photoPlace(photo);
      expect(place, photo.src).toBe(STATE_NAME[photo.state]);
      for (const town of towns) expect(place === town, `${photo.src} ${town}`).toBe(false);
    }
  });

  it('gives no photo to any page of a service with no located real photo', () => {
    const empty = [...new Set(COMBOS.map((c) => c.service))].filter(
      (service) => locatedPhotosForService(service).length === 0,
    );
    // Today: no real finished basement photo exists.
    expect(empty).toContain('basements');
    for (const { service, city } of COMBOS) {
      if (!empty.includes(service)) continue;
      expect(fallbackPhotoFor(service, city), `${service}-${city}`).toBeNull();
    }
  });

  it('does not put a deck photo on an outdoor living page', () => {
    expect(locatedPhotosForService('outdoor-living')).toEqual([]);
  });

  it('keeps the Bethesda builder photos (painting-only job) off the site', () => {
    const pool = locatedPhotos().map((photo) => photo.src);
    for (const src of Object.keys(HELD_FROM_FALLBACK)) {
      expect(GALLERY_IMAGES.some((img) => img.src === src), src).toBe(false);
      expect(pool, src).not.toContain(src);
    }
  });

  it('keeps every extra located photo real and on disk', () => {
    for (const photo of EXTRA_LOCATED_PHOTOS) {
      expect(isVerifiedWorkImage(photo.src), photo.src).toBe(true);
      expect(existsSync(join(process.cwd(), 'public', photo.src)), photo.src).toBe(true);
      if (photo.citySlug) expect(getServiceArea(photo.citySlug)?.state, photo.src).toBe(photo.state);
    }
  });

  it('gives neighbouring pages of a service different photos when more than one exists', () => {
    let previous: { service: string; src: string } | null = null;
    for (const { service, photo } of withFallback) {
      if (previous && previous.service === service && locatedPhotosForService(service).length > 1) {
        expect(photo.src, `${service} after ${previous.src}`).not.toBe(previous.src);
      }
      previous = { service, src: photo.src };
    }
  });

  it('does not repeat a photo across one town\'s pages when the pool allows it', () => {
    const byTown = new Map<string, { service: string; src: string }[]>();
    for (const { service, city, photo } of withFallback) {
      byTown.set(city, [...(byTown.get(city) ?? []), { service, src: photo.src }]);
    }
    for (const [town, rows] of byTown) {
      for (const row of rows) {
        const clash = rows.filter((other) => other !== row && other.src === row.src);
        if (clash.length > 0) {
          expect(locatedPhotosForService(row.service).length, `${town} ${row.src}`).toBeLessThanOrEqual(2);
        }
      }
    }
  });
});

describe('proof fallback: reviews', () => {
  const withFallback = COMBOS.flatMap((combo) => {
    const review = fallbackReviewFor(combo.service, combo.city);
    return review ? [{ ...combo, review }] : [];
  });

  it('adds a review to some pages, and only to pages whose own reviews match no service', () => {
    expect(withFallback.length).toBeGreaterThan(0);
    for (const { service, city } of withFallback) {
      expect(lacksMatchingReview(ownProofReviewsFor(service, city)), `${service}-${city}`).toBe(true);
    }
    for (const { service, city } of COMBOS) {
      if (lacksMatchingReview(ownProofReviewsFor(service, city))) continue;
      expect(fallbackReviewFor(service, city), `${service}-${city}`).toBeNull();
    }
  });

  it('shows only reviews that exist word for word in the source data', () => {
    for (const { service, city, review } of withFallback) {
      const label = `${service}-${city} ${review.id}`;
      const source = REVIEW_DRAFTS.find((row) => row.id === review.id);
      expect(source, label).toBeTruthy();
      // The stored object itself, not a copy that could have been edited.
      expect(REVIEWS.includes(review), label).toBe(true);
      expect(review.quote, label).toBe(source?.quote);
      expect(review.author, label).toBe(source?.author);
      expect(review.rating, label).toBe(source?.rating);
      expect(review.location, label).toBe(source?.location);
      expect(review.projectType, label).toBe(source?.projectType);
      expect(review.source, label).toBe('google');
      expect(review.verified, label).toBe(true);
    }
  });

  it('prefers the same service, then the same family, then the same state', () => {
    // Decks: both Google deck reviews, nothing else.
    expect(googleFallbackCandidates('decks', 'frederick-md').map((r) => r.serviceSlug)).toEqual([
      'decks',
      'decks',
    ]);
    // Outdoor living has no review of its own; decks is the same family.
    for (const review of googleFallbackCandidates('outdoor-living', 'leesburg-va')) {
      expect(review.serviceSlug).toBe('decks');
    }
    // No service or family match: a Virginia page gets Virginia reviews.
    const additionsVa = googleFallbackCandidates('additions', 'leesburg-va');
    expect(additionsVa.length).toBeGreaterThan(0);
    for (const review of additionsVa) {
      expect(getServiceArea(review.citySlug ?? '')?.state).toBe('VA');
    }
    // No service, family or state match: any published Google review.
    expect(googleFallbackCandidates('additions', 'martinsburg-wv').length).toBe(
      REVIEWS.filter((r) => r.source === 'google' && r.verified).length,
    );
  });

  it('never puts a roof quote on a page that is not roofing', () => {
    for (const { service, review } of withFallback) {
      if (service === 'roofing') continue;
      expect(/\broofs?\b/i.test(review.quote), `${service} ${review.id}`).toBe(false);
    }
  });

  it('gives neighbouring pages of a service different reviews when more than one is available', () => {
    let previous: { service: string; id: string } | null = null;
    for (const { service, city, review } of withFallback) {
      if (
        previous &&
        previous.service === service &&
        googleFallbackCandidates(service, city).length > 1
      ) {
        expect(review.id, `${service}-${city} after ${previous.id}`).not.toBe(previous.id);
      }
      previous = { service, id: review.id };
    }
  });
});

describe('proof fallback: stable choice', () => {
  it('returns the same pick every time it is asked', async () => {
    const first = COMBOS.map((c) => [
      fallbackPhotoFor(c.service, c.city)?.src ?? null,
      fallbackReviewFor(c.service, c.city)?.id ?? null,
    ]);
    vi.resetModules();
    const fresh = await import('@/lib/proof-fallback');
    const second = COMBOS.map((c) => [
      fresh.fallbackPhotoFor(c.service, c.city)?.src ?? null,
      fresh.fallbackReviewFor(c.service, c.city)?.id ?? null,
    ]);
    expect(second).toEqual(first);
  });

  it('returns nothing for a page that is not published', () => {
    expect(fallbackPhotoFor('decks', 'not-a-town')).toBeNull();
    expect(fallbackReviewFor('decks', 'not-a-town')).toBeNull();
  });
});

describe('proof fallback: rendered pages', () => {
  it('renders the photo with its honest caption on a page that has no photo of its own', async () => {
    const target = COMBOS.find(
      (c) => c.service === 'decks' && fallbackPhotoFor(c.service, c.city),
    )!;
    const photo = fallbackPhotoFor(target.service, target.city)!;
    const page = ALL_SERVICE_AREAS.find((area) => area.slug === target.city)!;
    const { container } = await renderCombo(target.service, target.city);

    const blocks = container.querySelectorAll('[data-proof-fallback-photo]');
    expect(blocks).toHaveLength(1);
    expect(blocks[0].querySelector('img')?.getAttribute('src')).toBe(photo.src);
    const caption = blocks[0].querySelector('[data-proof-fallback-caption]')?.textContent ?? '';
    expect(caption).toBe(photo.caption);
    expect(caption).toContain(photo.place);
    expect(blocks[0].textContent).not.toContain(page.city);
    expect(blocks[0].textContent).not.toMatch(/inspiration/i);
  });

  it('renders no image block on a page whose service has no real photo', async () => {
    const target = COMBOS.find(
      (c) => c.service === 'basements' && ownProofPhotosFor(c.service, c.city).length === 0,
    )!;
    const { container } = await renderCombo(target.service, target.city);
    expect(container.querySelector('[data-proof-fallback-photo]')).toBeNull();
    expect(container.querySelector('figure img')).toBeNull();
  });

  it('renders no fallback block on a page that has its own photos', async () => {
    const target = COMBOS.find((c) => ownProofPhotosFor(c.service, c.city).length > 0)!;
    const { container } = await renderCombo(target.service, target.city);
    expect(container.querySelector('[data-proof-fallback-photo]')).toBeNull();
  });

  it('renders the Google review exactly as stored, with the rating line from SOCIAL_PROOF', async () => {
    const target = COMBOS.find(
      (c) => c.service === 'decks' && fallbackReviewFor(c.service, c.city),
    )!;
    const review = fallbackReviewFor(target.service, target.city)!;
    const { container } = await renderCombo(target.service, target.city);

    const quotes = [...container.querySelectorAll('blockquote')].map((q) => q.textContent);
    expect(quotes[0]).toBe(`“${review.quote}”`);
    const firstCard = container.querySelector('blockquote')!.closest('figure')!;
    expect(firstCard.querySelector('figcaption p')?.textContent).toBe(review.author);
    if (review.location) expect(firstCard.textContent).toContain(review.location);

    const rating = container.querySelector('[data-google-rating]');
    expect(rating?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      `★ ${SOCIAL_PROOF.googleRating!.toFixed(1)} from ${SOCIAL_PROOF.googleReviewCount} Google reviews`,
    );
    // The heading does not call an out-of-town reviewer a local homeowner.
    const page = ALL_SERVICE_AREAS.find((area) => area.slug === target.city)!;
    if (review.citySlug !== target.city) {
      expect(container.textContent).not.toContain(`What ${page.city} homeowners say.`);
    }
    // No review markup for search engines.
    for (const script of container.querySelectorAll('script[type="application/ld+json"]')) {
      expect(script.textContent).not.toMatch(/AggregateRating|"Review"/);
    }
  });

  it('adds no rating line to a page that already has a matching review', async () => {
    const target = COMBOS.find((c) => !lacksMatchingReview(ownProofReviewsFor(c.service, c.city)))!;
    const { container } = await renderCombo(target.service, target.city);
    expect(container.querySelector('[data-google-rating]')).toBeNull();
  });
});

describe('GoogleRatingLine', () => {
  it('renders nothing until the numbers are verified', () => {
    const { container } = render(
      <GoogleRatingLine config={{ ...SOCIAL_PROOF, verified: false }} />,
    );
    expect(container.innerHTML).toBe('');
  });

  it('prints only the numbers it is given', () => {
    const { container } = render(
      <GoogleRatingLine config={{ ...SOCIAL_PROOF, verified: true, googleRating: 4.9, googleReviewCount: 12 }} />,
    );
    expect(container.textContent?.replace(/\s+/g, ' ').trim()).toBe('★ 4.9 from 12 Google reviews');
  });

  it('links to the Google profile by default', () => {
    const { container } = render(
      <GoogleRatingLine config={{ ...SOCIAL_PROOF, verified: true, googleRating: 4.9, googleReviewCount: 12 }} />,
    );
    const link = container.querySelector('a');
    expect(link).not.toBeNull();
    expect(link).toHaveAttribute('target', '_blank');
    expect(link?.textContent).toBe('4.9 from 12 Google reviews');
  });

  it('prints the same text with no link when linked={false}', () => {
    const { container } = render(
      <GoogleRatingLine
        linked={false}
        config={{ ...SOCIAL_PROOF, verified: true, googleRating: 4.9, googleReviewCount: 12 }}
      />,
    );
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent?.replace(/\s+/g, ' ').trim()).toBe('★ 4.9 from 12 Google reviews');
  });

  it('renders nothing unverified even when unlinked', () => {
    const { container } = render(
      <GoogleRatingLine linked={false} config={{ ...SOCIAL_PROOF, verified: false }} />,
    );
    expect(container.innerHTML).toBe('');
  });
});
