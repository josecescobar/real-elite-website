import { ArrowRight, Phone } from 'lucide-react';
import PhoneLink from '@/components/analytics/PhoneLink';
import { BUSINESS } from '@/lib/constants';

/**
 * End-of-article (or mid-article) estimate CTA card.
 * Larger, more deliberate than the sticky bar.
 *
 * `href`/`label` default to the free-estimate form so the bare
 * `<EstimateCTACard />` an author drops into MDX keeps behaving exactly as
 * before. GuideTemplate overrides them per article: a roofing guide sends the
 * reader to the instant roof quote instead, since that answers the question
 * the article just raised in about a minute.
 */
type Props = {
  heading?: string;
  body?: string;
  href?: string;
  label?: string;
  eyebrow?: string;
};

export default function EstimateCTACard({
  heading = 'Request an estimate for a project like this',
  body = 'Tell us what you’re picturing. Three short steps, about 60 seconds — a real project lead reaches out after reviewing your request to schedule your free on-site walk-through.',
  href = '/contact#estimate',
  label = 'Get My Free Estimate',
  eyebrow = 'Free, written estimate',
}: Props) {
  return (
    <aside className="not-prose my-12 bg-navy-800 text-white rounded-lg shadow-card-elevated p-7 sm:p-9">
      <p className="text-[0.65rem] uppercase tracking-[0.18em] font-semibold text-brand-red-light mb-2">
        {eyebrow}
      </p>
      <h3 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight mb-3">
        {heading}
      </h3>
      <p className="text-charcoal-200 leading-relaxed mb-5 max-w-prose">{body}</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <a
          href={href}
          className="inline-flex items-center gap-2 bg-brand-red text-white px-7 py-3.5 rounded-md font-bold text-sm hover:bg-brand-red-dark transition-colors shadow-lg shadow-navy-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-800 focus-visible:ring-brand-red"
        >
          {label}
          <ArrowRight className="w-4 h-4" />
        </a>
        <PhoneLink
          location="estimate_cta_card"
          className="inline-flex items-center gap-2 font-bold text-sm text-white underline decoration-white/40 underline-offset-4 hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-800 focus-visible:ring-brand-red rounded-sm"
        >
          <Phone className="w-4 h-4" aria-hidden="true" />
          Or call {BUSINESS.phone}
        </PhoneLink>
      </div>
    </aside>
  );
}
