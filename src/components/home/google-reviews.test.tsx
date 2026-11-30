import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import TrustBar from './TrustBar';
import ReviewsIndex from '@/components/reviews/ReviewsIndex';
import { BUSINESS, SOCIAL_PROOF } from '@/lib/constants';
import { getFeaturedReviews } from '@/lib/reviews';
import { aggregateRatingSchema, reviewJsonLdNodes } from '@/lib/social-proof';

afterEach(cleanup);

describe('verified Google proof', () => {
  it('renders the exact live rating and count in the Review Center and TrustBar', () => {
    render(<ReviewsIndex service={null} />);
    expect(screen.getByText('5.0')).toBeInTheDocument();
    expect(screen.getByText('From 7 Google reviews')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Google Reviews' })).toHaveAttribute('href', BUSINESS.social.google);
    for (const review of getFeaturedReviews()) {
      expect(screen.getByText(review.author)).toBeInTheDocument();
      expect(screen.getByText(`“${review.quote}”`)).toBeInTheDocument();
    }
    expect(document.body.textContent).not.toContain('Iris Fuentes');
    cleanup();
    render(<TrustBar />);
    expect(screen.getByText('5.0★')).toBeInTheDocument();
    expect(screen.getByText('7 Google Reviews')).toBeInTheDocument();
  });

  it('admits only the three evidenced Google excerpts as featured proof', () => {
    const featured = getFeaturedReviews();
    expect(featured.map(r => r.author)).toEqual(['Tom S.', 'Cesar M.', 'Shahab R.']);
    expect(featured.every(r => r.source === 'google' && r.verified && r.rating === 5 && r.sourceUrl === BUSINESS.social.google)).toBe(true);
    expect(BUSINESS.social.google).toBe('https://www.google.com/maps?cid=13647109271157863950');
    expect(featured[0].quote).toBe('Hired them to replace my 16x40 wooden deck with a trex deck. A lot involved as it sits high off the ground and they needed to add a joist in between each current one and also added a bunch of braces that were needed. It took longer than anticipated but it looks amazing. ... I would recommend then to anyone in a minute.');
    expect(featured[1].quote).toBe('From start to finish, the entire process was smooth, professional, and stress-free. The quality of their work was outstanding, and they did an incredible job making sure everything was remodeled beautifully and kept extremely clean throughout the project. ... They truly exceeded my expectations!');
    expect(featured[2].quote).toBe('I have little kids and no longer have to worry about splinters or broken pieces anymore now that I have composite wood installed. This will last forever. Highly recommend them.');
  });

  it('emits no rating or review schema even with verified Google proof', () => {
    expect(SOCIAL_PROOF.verified).toBe(true);
    expect(aggregateRatingSchema()).toBeUndefined();
    expect(reviewJsonLdNodes(getFeaturedReviews())).toEqual([]);
    expect(aggregateRatingSchema({ ...SOCIAL_PROOF, verified: false })).toBeUndefined();
  });
});
