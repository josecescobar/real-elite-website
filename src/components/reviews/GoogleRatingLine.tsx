import { BUSINESS, SOCIAL_PROOF } from '@/lib/constants';
import { hasVerifiedReviews, type SocialProofConfig } from '@/lib/social-proof';

/**
 * The verified Google rating line, e.g. "★ 5.0 from 7 Google reviews".
 *
 * Same gate and same numbers as the homepage and LocalProjectCTA: both come
 * from SOCIAL_PROOF, which mirrors the live Google Business Profile. Renders
 * nothing until those numbers are marked verified. No JSON-LD.
 */
export default function GoogleRatingLine({
  config = SOCIAL_PROOF,
  className = '',
}: {
  config?: SocialProofConfig;
  className?: string;
}) {
  if (!hasVerifiedReviews(config)) return null;

  return (
    <p data-google-rating="" className={`text-sm text-navy-800 ${className}`.trim()}>
      <span aria-hidden="true" className="text-gold-500">★</span>{' '}
      <a
        href={BUSINESS.social.google}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold underline-offset-4 hover:underline"
      >
        {config.googleRating?.toFixed(1)} from {config.googleReviewCount} Google reviews
      </a>
    </p>
  );
}
