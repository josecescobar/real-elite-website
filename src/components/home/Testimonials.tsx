import Link from 'next/link';
import Container from '@/components/shared/Container';
import Reveal from '@/components/shared/Reveal';
import SectionHeader from '@/components/shared/SectionHeader';
import { REVIEWS } from '@/lib/reviews';
import ReviewCard from '@/components/reviews/ReviewCard';
import { BUSINESS, SOCIAL_PROOF } from '@/lib/constants';
import { hasVerifiedReviews } from '@/lib/social-proof';

export default function Testimonials() {
  // Three verified Google reviews, plus the Thumbtack quote the homepage has always shown.
  const HOMEPAGE_REVIEW_IDS = [
    'google-tom-s-2026-07',
    'google-cesar-m-2026-11',
    'google-shahab-r-2025-12',
    'thumbtack-customer-2026-01-14',
  ];
  const reviews = HOMEPAGE_REVIEW_IDS.map((id) => REVIEWS.find((r) => r.id === id)).filter(
    (r): r is (typeof REVIEWS)[number] => Boolean(r),
  );
  if (!reviews.length) return null;

  return (
    <section className="bg-white py-20 md:py-28">
      <Container size="wide">
        <SectionHeader
          eyebrow="What Clients Say"
          title="The receipts from homeowners we&rsquo;ve actually worked for."
        />

        {hasVerifiedReviews(SOCIAL_PROOF) && (
          <p className="mt-6 text-center text-base text-navy-800">
            <span aria-hidden="true" className="text-amber-500 tracking-widest">★★★★★</span>{' '}
            <a
              href={BUSINESS.social.google}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline-offset-4 hover:underline"
            >
              {SOCIAL_PROOF.googleRating?.toFixed(1)} from {SOCIAL_PROOF.googleReviewCount} Google reviews
            </a>
          </p>
        )}

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {reviews.map((review, i) => (
            <Reveal key={review.id} index={i % 2}>
              <ReviewCard review={review} />
            </Reveal>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/reviews"
            className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.15em] text-navy-800 hover:text-brand-red transition-colors"
          >
            Read All Reviews →
          </Link>
        </div>
      </Container>
    </section>
  );
}
