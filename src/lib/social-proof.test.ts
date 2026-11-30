import { describe, it, expect } from 'vitest';
import {
  hasVerifiedReviews,
  ratingLabel,
  liveBadges,
  aggregateRatingSchema,
  REVIEW_SCHEMA_ENABLED,
  reviewJsonLdNodes,
  type SocialProofConfig,
} from './social-proof';
import { SOCIAL_PROOF } from './constants';

const base: SocialProofConfig = {
  verified: false,
  googleRating: null,
  googleReviewCount: null,
  projectsCompleted: null,
  badges: [
    { name: 'Google', label: 'Google Reviews', href: 'https://example.com/google' },
    { name: 'BBB', label: 'BBB profile', href: null },
  ],
};

const verified: SocialProofConfig = {
  ...base,
  verified: true,
  googleRating: 4.9,
  googleReviewCount: 127,
  projectsCompleted: 500,
};

describe('hasVerifiedReviews', () => {
  it('is false when not verified', () => {
    expect(hasVerifiedReviews(base)).toBe(false);
  });

  it('is false when verified but missing rating or count (partial data)', () => {
    expect(hasVerifiedReviews({ ...base, verified: true })).toBe(false);
    expect(
      hasVerifiedReviews({ ...base, verified: true, googleRating: 4.9 })
    ).toBe(false);
    expect(
      hasVerifiedReviews({ ...base, verified: true, googleReviewCount: 127 })
    ).toBe(false);
  });

  it('is true only when verified with both rating and count', () => {
    expect(hasVerifiedReviews(verified)).toBe(true);
  });
});

describe('ratingLabel', () => {
  it('returns null when unverified (callers keep existing copy)', () => {
    expect(ratingLabel(base)).toBeNull();
  });

  it('formats rating and count when verified', () => {
    expect(ratingLabel(verified)).toEqual({
      number: '4.9★',
      label: '127 Google Reviews',
    });
  });

  it('always shows one decimal place', () => {
    expect(ratingLabel({ ...verified, googleRating: 5 })?.number).toBe('5.0★');
  });
});

describe('liveBadges', () => {
  it('returns only badges with a real href', () => {
    const result = liveBadges(base);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Google');
  });

  it('returns nothing when no badge is configured', () => {
    expect(
      liveBadges({ ...base, badges: [{ name: 'BBB', label: 'BBB', href: null }] })
    ).toEqual([]);
  });
});

describe('aggregateRatingSchema', () => {
  it('is undefined when unverified (no self-serving review markup)', () => {
    expect(aggregateRatingSchema(base)).toBeUndefined();
  });

  it('is undefined even when verified while review schema is disabled', () => {
    expect(REVIEW_SCHEMA_ENABLED).toBe(false);
    expect(aggregateRatingSchema(verified)).toBeUndefined();
  });
});

describe('live SOCIAL_PROOF config (ships honest by default)', () => {
  it('mirrors the owner-verified Google profile and keeps the verification gate', () => {
    expect(hasVerifiedReviews(SOCIAL_PROOF)).toBe(true);
    expect(SOCIAL_PROOF.verified).toBe(true);
    expect(ratingLabel()).toEqual({ number: '5.0★', label: '7 Google Reviews' });
    expect(aggregateRatingSchema()).toBeUndefined();
    expect(aggregateRatingSchema({ ...SOCIAL_PROOF, verified: false })).toBeUndefined();
  });
});

describe('reviewJsonLdNodes', () => {
  it('emits no schema for verified Google reviews while review schema is disabled', () => {
    expect(reviewJsonLdNodes([{
      source: 'google', verified: true, author: 'A. B.',
      quote: 'Checked against Google.', rating: 5, date: '2026-01-01',
    }])).toEqual([]);
    expect(reviewJsonLdNodes([])).toEqual([]);
  });
});
