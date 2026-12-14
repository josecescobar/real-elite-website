import Link from 'next/link';
import { ArrowRight, Phone, Star } from 'lucide-react';
import BookEstimateVisitButton from '@/components/booking/BookEstimateVisitButton';
import PhoneLink from '@/components/analytics/PhoneLink';
import TrackedLink from '@/components/analytics/TrackedLink';
import { BUSINESS, SOCIAL_PROOF } from '@/lib/constants';
import { hasVerifiedReviews } from '@/lib/social-proof';
import { LOCAL_CTA_FORM_HREF, type LocalProjectCtaData } from '@/lib/local-project-cta';

/**
 * The early call to action on permit guides and blog posts, rendered once per
 * page directly under the answer block.
 *
 * These two templates take most of the site's organic clicks, and before this
 * the first way to reach us sat halfway down the page or lower with no phone
 * link. This puts a call button, the free-site-visit form, one relevant
 * service page, and one real Google review in front of the reader as soon as
 * the question is answered.
 *
 * Callers resolve `data` with `localCtaForPermitGuide` / `localCtaForPost`
 * (src/lib/local-project-cta.ts). The review is a published Google review from
 * src/lib/reviews, shown verbatim, and only when it matches the page's kind of
 * work. A page with no matching review shows the verified Google rating line
 * instead (same gate and numbers as the homepage). No Review JSON-LD is
 * emitted here.
 */
type Props = LocalProjectCtaData & {
  /** GA4 slot label, e.g. `permit_guide_local_cta`. */
  location: string;
};

export default function LocalProjectCTA({ areaLabel, contextLink, serviceGroups, review, location }: Props) {
  return (
    <aside
      data-local-project-cta=""
      aria-label="Free site visit"
      className="not-prose mb-12 rounded-lg border border-charcoal-200 bg-steel-50 p-6 sm:p-8"
    >
      <p className="font-heading text-xl sm:text-2xl font-extrabold leading-snug text-navy-800">
        Free site visit in {areaLabel}
      </p>
      <p className="mt-2 text-sm text-charcoal-600">Family-run. One project lead, start to finish.</p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <PhoneLink
          location={location}
          className="inline-flex items-center gap-2 rounded-md bg-brand-red px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call {BUSINESS.phone}
        </PhoneLink>
        <TrackedLink
          href={LOCAL_CTA_FORM_HREF}
          eventName="estimate_cta_click"
          eventParams={{ location }}
          className="inline-flex items-center gap-2 rounded-md border border-navy-800 px-5 py-3 text-sm font-bold text-navy-800 transition-colors hover:bg-navy-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-800 focus-visible:ring-offset-2"
        >
          Request a free site visit
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </TrackedLink>
        <BookEstimateVisitButton />
      </div>

      <p className="mt-4 text-sm text-charcoal-700">
        Related:{' '}
        <Link
          href={contextLink.href}
          data-local-cta-context=""
          className="font-semibold text-brand-red hover:text-brand-red-dark hover:underline"
        >
          {contextLink.label}
        </Link>
      </p>

      {serviceGroups && serviceGroups.length > 0 && (
        <details className="mt-4 border-t border-charcoal-200 pt-4 text-sm">
          <summary className="cursor-pointer font-semibold text-navy-800">
            Browse services in {areaLabel}
          </summary>
          <dl className="mt-4 space-y-4">
            {serviceGroups.map(({ place, links }) => (
              <div key={place}>
                <dt className="font-bold text-navy-800">{place}</dt>
                <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-2">
                  {links.map(({ href, label }) => (
                    <Link key={href} href={href} className="text-brand-red underline underline-offset-4">
                      {label}
                    </Link>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}

      {review && (
        <figure data-review-id={review.id} className="mt-6 border-t border-charcoal-200 pt-5">
          <div className="mb-2 flex gap-1" role="img" aria-label={`${review.rating} out of 5 stars`}>
            {Array.from({ length: review.rating }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-gold-500 text-gold-500" strokeWidth={0} aria-hidden="true" />
            ))}
          </div>
          <blockquote className="text-sm leading-relaxed text-charcoal-800">
            &ldquo;{review.quote}&rdquo;
          </blockquote>
          <figcaption className="mt-2 text-xs text-charcoal-600">
            <span className="font-semibold text-navy-800">{review.author}</span>
            {review.location && <span> · {review.location}</span>}
            {review.projectType && <span> · {review.projectType}</span>}
            <span> · Google review</span>
          </figcaption>
        </figure>
      )}

      {!review && hasVerifiedReviews(SOCIAL_PROOF) && (
        <p data-google-rating="" className="mt-6 border-t border-charcoal-200 pt-5 text-sm text-navy-800">
          <span aria-hidden="true" className="text-gold-500">★</span>{' '}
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
    </aside>
  );
}
