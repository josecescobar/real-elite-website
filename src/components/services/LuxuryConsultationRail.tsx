import Link from 'next/link';
import QuickVisitForm from '@/components/conversion/QuickVisitForm';
import { Calendar, Phone, ShieldCheck } from 'lucide-react';
import { BUSINESS } from '@/lib/constants';
import type { ConsultationProjectType } from '@/lib/cta-intent';
import PhoneLink from '@/components/analytics/PhoneLink';

/**
 * Right-rail block shown on luxury market pages (the McLean / Great Falls /
 * Vienna / Old Town / Middleburg etc. service-area and service-city deep-link
 * pages). Swaps the standard multi-step estimate form for a refined,
 * confidence-building CTA that routes high-ticket inquiries to the dedicated
 * /design-consultation intake.
 *
 * Why a separate component, not just a different form: the visual register
 * for a $300k buyer needs to feel curated, not transactional. A clean card
 * with the value proposition + a single high-intent CTA outperforms a long
 * estimate form on this audience.
 */
type Props = {
  /**
   * Optional project type to pre-select when the visitor lands on the
   * consultation page (set on service-city combo pages so a Bathroom →
   * McLean visitor lands with "Primary Bath / Suite" already filled).
   */
  initialProjectType?: ConsultationProjectType;
  initialService?: string;
};

export default function LuxuryConsultationRail({ initialProjectType, initialService }: Props) {
  const consultationHref = initialProjectType
    ? `/design-consultation?type=${initialProjectType}`
    : '/design-consultation';

  return (
    <aside aria-label="Design consultation" className="lg:sticky lg:top-24 scroll-mt-24" id="estimate">
      <QuickVisitForm initialService={initialService ?? initialProjectType} />
      <div className="mt-6 bg-navy-900 text-white rounded-lg p-7 lg:p-8 shadow-card-elevated">
        <p className="text-brand-red-light text-[0.65rem] uppercase tracking-[0.18em] font-bold mb-3">
          For Premium Projects
        </p>
        <h3 className="font-heading text-2xl lg:text-3xl font-extrabold leading-tight mb-3">
          Schedule a Phone Consultation
        </h3>
        <p className="text-charcoal-200 text-sm leading-relaxed mb-4">
          A 20–30 minute call about the project, the vision, and the fit. Pick the window that
          suits you best — no pressure, no obligation.
        </p>
        <p className="text-white text-sm font-semibold leading-relaxed mb-7">{BUSINESS.tagline}</p>

        <ul className="space-y-3 mb-7">
          <li className="flex items-start gap-3 text-sm">
            <Calendar className="w-4 h-4 text-brand-red flex-shrink-0 mt-0.5" />
            <span className="text-charcoal-200">
              <span className="text-white font-semibold">The first site visit is free.</span> We
              walk the space with you and talk through scope and budget.
            </span>
          </li>
          <li className="flex items-start gap-3 text-sm">
            <ShieldCheck className="w-4 h-4 text-brand-red flex-shrink-0 mt-0.5" />
            <span className="text-charcoal-200">
              <span className="text-white font-semibold">Discreet, professional</span> — designer
              and architect collaboration welcomed
            </span>
          </li>
        </ul>

        <Link
          href={consultationHref}
          className="block w-full text-center bg-brand-red text-white px-6 py-3.5 rounded-md font-bold text-sm hover:bg-brand-red-dark transition-colors shadow-lg shadow-navy-950/40 focus-ring-on-navy"
        >
          Request a Call →
        </Link>

        {/* Same size, weight and padding as the request button: calling is an
            equal first choice here, not a footnote under it. */}
        <PhoneLink
          location="luxury_rail"
          className="mt-3 flex w-full items-center justify-center gap-2 bg-white text-navy-900 px-6 py-3.5 rounded-md font-bold text-sm hover:bg-brand-red-light transition-colors shadow-lg shadow-navy-950/40 focus-ring-on-navy"
        >
          <Phone className="w-4 h-4" aria-hidden="true" />
          Call {BUSINESS.phone}
        </PhoneLink>
      </div>
    </aside>
  );
}
