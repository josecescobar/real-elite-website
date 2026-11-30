import Link from 'next/link';
import Container from '@/components/shared/Container';
import SectionHeader from '@/components/shared/SectionHeader';
import { getFeaturedReviews } from '@/lib/reviews';
import ReviewCard from '@/components/reviews/ReviewCard';

export default function Testimonials() {
  const reviews = getFeaturedReviews(4);
  if (!reviews.length) return null;

  return (
    <section className="bg-white py-20 md:py-28">
      <Container size="wide">
        <SectionHeader
          eyebrow="What Clients Say"
          title="The receipts from homeowners we&rsquo;ve actually worked for."
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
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
