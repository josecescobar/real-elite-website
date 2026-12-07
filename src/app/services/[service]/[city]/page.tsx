import type { Metadata } from 'next';
import { loudounGuidesFor } from '@/lib/loudoun-guides';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import {
  BUSINESS,
  SERVICES,
  ALL_SERVICE_AREAS,
  LUXURY_CITY_SLUGS,
  formatAreaPlace,
  areaSchemaType,
} from '@/lib/constants';
import { SERVICE_DATA } from '@/lib/services-data';
import Container from '@/components/shared/Container';
import SectionHeader from '@/components/shared/SectionHeader';
import QuickVisitForm from '@/components/conversion/QuickVisitForm';
import StickyEstimateRail from '@/components/services/StickyEstimateRail';
import LuxuryConsultationRail from '@/components/services/LuxuryConsultationRail';
import InvestmentRanges from '@/components/services/InvestmentRanges';
import PrecisionProcess from '@/components/home/PrecisionProcess';
import AssurancesBand from '@/components/home/AssurancesBand';
import RelatedGuides from '@/components/services/RelatedGuides';
import JsonLd from '@/components/seo/JsonLd';
import FAQSchema from '@/components/seo/FAQSchema';
import { buildBreadcrumbSchema, buildMetadata } from '@/lib/seo';
import {
  CONTENT,
  defaultComboTitle,
  defaultComboDescription,
  comboPublishesPricing,
  unconfirmedClaimIdsInCombo,
  splitComboKey,
  type FeaturedServiceSlug,
  type ComboCitySlug,
} from '@/lib/service-city-content';
import { primaryCtaForService, type ConsultationProjectType } from '@/lib/cta-intent';
import PhoneLink from '@/components/analytics/PhoneLink';
import { selectTrustBullets } from '@/lib/trust-bullets';
import ProofGallery from '@/components/services/ProofGallery';
import PermitGuideLink from '@/components/PermitGuideLink';
import ReviewsSection from '@/components/reviews/ReviewsSection';
import { FairfaxBasementDetailsNote } from '@/components/services/LuxuryTownRound16';
import { reviewsMatchCity } from '@/lib/proof-package';
import ProofFallbackPhoto from '@/components/services/ProofFallbackPhoto';
import {
  fallbackPhotoFor,
  fallbackReviewFor,
  ownProofPhotosFor,
  ownProofReviewsFor,
} from '@/lib/proof-fallback';

// ─── Data ────────────────────────────────────────────────────────────────────

/**
 * Maps a service slug to the project type the luxury design-consultation
 * form expects. Used on luxury markets so a Bathroom → McLean visitor lands
 * on /design-consultation?type=bathroom with the field pre-selected.
 */
const CONSULTATION_TYPE_FOR_SERVICE: Partial<
  Record<FeaturedServiceSlug, ConsultationProjectType>
> = {
  bathrooms: 'bathroom',
  kitchens: 'kitchen',
  basements: 'basement',
  remodeling: 'whole-home',
  additions: 'addition',
  // Outdoor living is the luxury line that actually ranks in Loudoun: decks
  // hold four top-10 and twelve top-20 positions there, against zero top-10
  // for kitchen/bath. Without this mapping those pages rendered the luxury
  // consultation rail with nothing preselected while the header CTA fell
  // through to "Free Estimate" — a $60k Brambleton deck enquiry treated like
  // a handyman call.
  decks: 'outdoor-living',
  'outdoor-living': 'outdoor-living',
};

// ─── Static Params ────────────────────────────────────────────────────────────

/**
 * Refuse to render service+city combos outside generateStaticParams.
 * Unpublished combos would otherwise be rendered
 * on-demand and hit notFound() at runtime — visible as soft 404s in
 * Search Console. With dynamicParams=false, Next returns a hard 404
 * for any combo not in the list.
 */
export const dynamicParams = false;

/**
 * Build params straight off the CONTENT keys so partial coverage is
 * safe — bathrooms/kitchens/basements only render in the markets where
 * a CONTENT entry exists. Adding a key to CONTENT auto-publishes the
 * route on next build.
 */
export function generateStaticParams() {
  return (Object.keys(CONTENT) as `${FeaturedServiceSlug}-${ComboCitySlug}`[]).map(
    (key) => {
      const { service, city } = splitComboKey(key);
      return { service, city };
    }
  );
}

// Cross-link helpers — derived from what's actually published in CONTENT.
function citiesForService(serviceSlug: string): readonly string[] {
  return (Object.keys(CONTENT) as `${FeaturedServiceSlug}-${ComboCitySlug}`[])
    .filter((k) => k.startsWith(`${serviceSlug}-`))
    .map((k) => k.slice(serviceSlug.length + 1));
}

function servicesForCity(citySlug: string): readonly string[] {
  const serviceSlugs = new Set<string>(SERVICES.map((service) => service.slug));
  return (Object.keys(CONTENT) as `${FeaturedServiceSlug}-${ComboCitySlug}`[])
    .filter((k) => k.endsWith(`-${citySlug}`))
    .map((k) => k.slice(0, k.length - citySlug.length - 1))
    .filter((service) => serviceSlugs.has(service));
}

// ─── Metadata ────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ service: string; city: string }>;
}): Promise<Metadata> {
  const { service, city } = await params;
  const serviceData = SERVICES.find((s) => s.slug === service);
  const cityData = ALL_SERVICE_AREAS.find((a) => a.slug === city);

  if (!serviceData || !cityData)
    return { title: 'Not Found', robots: { index: false } };

  // Home-turf combos override the generic template so the snippet can lead
  // with the thing the query actually asks for (price, response time). The
  // fallback is unchanged, so every combo without an override keeps the
  // metadata it shipped with.
  const meta = CONTENT[`${service}-${city}` as keyof typeof CONTENT];

  // "Northern Virginia", not "Northern Virginia, VA". Every combo city was a
  // town or a city until the region landed, so `${city}, ${state}` was safe
  // everywhere; it is not any more, and the fallbacks are byte-identical for
  // the 69 combos that predate it.
  const place = formatAreaPlace(cityData);

  const title = meta?.metaTitle ?? defaultComboTitle(serviceData.title, place);
  const description =
    meta?.metaDescription ?? defaultComboDescription(serviceData.title, place);

  return {
    ...buildMetadata({
      path: `/services/${service}/${city}`,
      title,
      description,
      keywords: [
        `${serviceData.title.toLowerCase()} ${cityData.city}`,
        `${cityData.city} ${serviceData.title.toLowerCase()}`,
        `${serviceData.title.toLowerCase()} contractor ${place}`,
        `${cityData.city} home improvement`,
        `${cityData.state} contractor`,
      ],
      // The route's opengraph-image.tsx is the card. Setting images here
      // would replace that file with the default social image.
      omitSocialImage: true,
    }),
    // Keep the authored document title. buildMetadata length-budgets <title>
    // and these combo titles are already the string that ships.
    title,
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function ServiceCityPage({
  params,
}: {
  params: Promise<{ service: string; city: string }>;
}) {
  const { service, city } = await params;
  const serviceData = SERVICES.find((s) => s.slug === service);
  const cityData = ALL_SERVICE_AREAS.find((a) => a.slug === city);
  const contentKey = `${service}-${city}` as keyof typeof CONTENT;
  const content = CONTENT[contentKey];

  if (!serviceData || !cityData || !content) {
    notFound();
  }

  // Authored per-combo guides win; Loudoun combos without them fall back to
  // the authored Loudoun pairing for the service (src/lib/loudoun-guides.ts).
  const relatedGuideSlugs = content.relatedGuideSlugs ?? loudounGuidesFor(service, city);

  const consultationType = CONSULTATION_TYPE_FOR_SERVICE[service as FeaturedServiceSlug];
  const primaryCta = primaryCtaForService(service, {
    luxuryMarket: LUXURY_CITY_SLUGS.has(city),
    consultationType,
  });
  const ctaDescription =
    primaryCta.intent === 'consultation'
      ? 'Tell us about the project and choose a call window. The call and the first site visit are free.'
      : primaryCta.intent === 'roof-quote'
        ? 'Enter your address, choose a roofing material, and get a ballpark replacement range in about 60 seconds.'
        : 'Three short steps, about 60 seconds — a real project lead reaches out after reviewing your request to schedule your free on-site walkthrough.';

  const place = formatAreaPlace(cityData);

  // Which trust bullets this page may publish. The rule lives in
  // src/lib/trust-bullets.ts, not here: three of these four bullets publish
  // claims registered `unconfirmed` in src/lib/claims.ts, and a rule that
  // lives in a page component can only be tested by rendering the page or by
  // copying the rule into the test. The copy is what shipped, and Codex showed
  // it was vacuous AND blind to the route's filter being weakened from `every`
  // to `some`. Same mistake serviceHrefForArea was extracted to fix.
  const trustPoints = selectTrustBullets(cityData, service, serviceData.title);
  const proofPhotos = ownProofPhotosFor(service, city);
  // A page with no photo of its own shows one real job photo of the same
  // service, captioned with where that job actually was. A page whose own
  // reviews are not about any service leads with one published Google review.
  // Both are null when the page has its own, or when nothing real exists.
  const fallbackPhoto = fallbackPhotoFor(service, city);
  const fallbackReview = fallbackReviewFor(service, city);
  const ownReviews = ownProofReviewsFor(service, city);
  const proofReviews = fallbackReview ? [fallbackReview, ...ownReviews] : ownReviews;
  const DeckPermitHoaBlock =
    service === 'decks' ? (await import('@/components/services/DeckPermitHoaBlock')).default : null;

  // AssurancesBand and PrecisionProcess publish four unconfirmed claims
  // sitewide. Trust bullets are already gated per page; these two bands were
  // not. `tests/built-claims.test.ts` treats a NEW combo URL inheriting them
  // as the claim spreading. Home market keeps both. A premium combo whose own
  // copy makes no unconfirmed claim does not get them from the template.
  const showSitewideClaimBands =
    cityData.market === 'home' || unconfirmedClaimIdsInCombo(service, city).length > 0;

  // SEO: Service schema scoped to this specific area, plus a BreadcrumbList.
  // No per-market LocalBusiness duplication (the global GeneralContractor in
  // layout.tsx already covers areaServed).
  const richServiceData = SERVICE_DATA[serviceData.slug];

  // The generic investment tiers describe the home market. On a premium page
  // that publishes its own figures they contradict it — basements top out at
  // "$90k – $140k+" while Great Falls publishes $250,000–$350,000 as a typical
  // build — so the page's own numbers win. Where a premium page publishes no
  // figures (the Loudoun exterior trades) the tiers stay: there they are in
  // the right band and are the only pricing the page has. See the helper.
  const showGenericInvestment = !(
    cityData.market === 'premium' && comboPublishesPricing(service, city)
  );

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: content.h1 ?? `${serviceData.title} in ${place}`,
    serviceType: richServiceData?.serviceType ?? serviceData.title,
    description:
      content.metaDescription ??
      (content.h1
        ? `${serviceData.title} services for ${place} homeowners by Real Elite Contracting.`
        : (richServiceData?.metaDescription ??
          `${serviceData.title} services for ${place} homeowners by Real Elite Contracting.`)),
    // Same @id as the sitewide GeneralContractor node in layout.tsx, so every
    // Service points at one business entity instead of declaring a second,
    // anonymous contractor per page. Phone comes from BUSINESS, never a literal.
    provider: {
      '@type': 'GeneralContractor',
      '@id': `${BUSINESS.url}/#business`,
      name: BUSINESS.name,
      url: `${BUSINESS.url}/`,
      telephone: BUSINESS.phoneRaw,
    },
    // `City` was hardcoded, which is wrong twice over: "Northern Virginia" is
    // not a city, and neither are the CDPs already in this list (Reston,
    // McLean, Great Falls, Burke, Fairfax Station). areaSchemaType emits the
    // generic `Place` for a locality and `AdministrativeArea` for a county or
    // region — the same correction #146 made to the area-page schema.
    areaServed: {
      '@type': areaSchemaType(cityData),
      name: cityData.city,
      containedInPlace: { '@type': 'State', name: cityData.state },
    },
    url: `${BUSINESS.url}/services/${service}/${city}`,
  };

  const localBusinessSchema = content.includeLocalBusiness
    ? {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        '@id': `${BUSINESS.url}/#business`,
        name: BUSINESS.name,
        url: `${BUSINESS.url}/`,
        telephone: BUSINESS.phoneRaw,
        areaServed: serviceSchema.areaServed,
      }
    : null;

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', item: BUSINESS.url },
    { name: 'Services', item: `${BUSINESS.url}/services` },
    { name: serviceData.title, item: `${BUSINESS.url}/services/${service}` },
    { name: place, item: `${BUSINESS.url}/services/${service}/${city}` },
  ]);

  // Cross-link rails — derived from what's actually published in CONTENT.
  const publishedOtherCities = new Set(citiesForService(serviceData.slug));
  const otherCitiesForThisService = ALL_SERVICE_AREAS.filter(
    (a) => a.slug !== cityData.slug && publishedOtherCities.has(a.slug)
  ).slice(0, 5);

  const publishedOtherServices = new Set(servicesForCity(cityData.slug));
  const otherServicesForThisCity = SERVICES.filter(
    (s) => s.slug !== serviceData.slug && publishedOtherServices.has(s.slug)
  );

  return (
    <>
      <JsonLd schema={serviceSchema} />
      <JsonLd schema={breadcrumbSchema} />
      {localBusinessSchema && <JsonLd schema={localBusinessSchema} />}
      {content.faqs && content.faqs.length > 0 && <FAQSchema items={[...content.faqs]} />}

      {/* Hero — editorial navy with brand-red eyebrow + breadcrumb */}
      <section className="relative isolate bg-navy-900 text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 gradient-navy-hero" />
        <Container size="wide" className="py-20 md:py-28 lg:py-32">
          <nav
            aria-label="Breadcrumb"
            className="text-xs sm:text-sm text-charcoal-300 mb-6 flex items-center gap-2 flex-wrap"
          >
            <Link href="/services" className="hover:text-white transition-colors">
              Services
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-charcoal-500" aria-hidden="true" />
            <Link
              href={`/services/${serviceData.slug}`}
              className="hover:text-white transition-colors"
            >
              {serviceData.title}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-charcoal-500" aria-hidden="true" />
            <Link
              href={`/service-areas/${cityData.slug}`}
              className="hover:text-white transition-colors"
            >
              {place}
            </Link>
          </nav>

          <p className="text-brand-red-light text-xs uppercase tracking-[0.18em] font-semibold mb-4 inline-flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> {place}
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.05] tracking-tight max-w-4xl">
            {content.h1 ?? (
              <>
                {serviceData.title}
                <br />
                <span className="text-brand-red">in {cityData.city}.</span>
              </>
            )}
          </h1>
          <p className="text-charcoal-200 text-lg md:text-xl mt-6 leading-relaxed max-w-2xl">
            {richServiceData?.hero?.sub ?? serviceData.description}
          </p>

          <div className="flex flex-wrap gap-4 mt-10">
            <a
              href={primaryCta.href}
              className="bg-brand-red text-white px-7 py-3.5 rounded-md font-bold text-sm hover:bg-brand-red-dark transition-colors shadow-lg shadow-navy-950/40"
            >
              {primaryCta.label} →
            </a>
            <PhoneLink
              location="combo_page_hero"
              className="bg-white/10 backdrop-blur-sm border border-white/20 text-white px-7 py-3.5 rounded-md font-bold text-sm hover:bg-white/20 transition-colors"
            >
              Call {BUSINESS.phone}
            </PhoneLink>
          </div>
        </Container>
      </section>

      {/* Body + sticky form rail */}
      <section className="bg-white py-16 md:py-24">
        <Container size="wide">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-7 xl:col-span-8 space-y-16">
              {/* Localized prose */}
              <div>
                <SectionHeader
                  eyebrow={`${serviceData.title} · ${cityData.city}`}
                  title={`Why ${cityData.city} homeowners hire us.`}
                />
                <div className="mt-7 space-y-5">
                  {content.paragraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-charcoal-700 text-base md:text-lg leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                <PermitGuideLink areaSlug={cityData.slug} />
                {content.notes && content.notes.length > 0 && (
                  <div className="mt-8 space-y-4">
                    {content.notes.map((note) => (
                      <div
                        key={note.heading}
                        className="bg-steel-50 rounded-lg border-l-4 border-brand-red p-6"
                      >
                        <h2 className="font-heading text-xl font-bold text-navy-800 mb-2">
                          {note.heading}
                        </h2>
                        <p className="text-charcoal-700 leading-relaxed">{note.body}</p>
                        <a
                          href={note.href}
                          className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-brand-red hover:text-brand-red-dark"
                          {...(note.href.startsWith('http')
                            ? { target: '_blank', rel: 'noopener noreferrer' }
                            : {})}
                        >
                          {note.linkLabel}
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {content.sections?.map((section) => (
                <div key={section.id}>
                  <h2 className="font-heading text-2xl md:text-3xl font-extrabold text-navy-800">
                    {section.title}
                  </h2>
                  <div className="mt-5 space-y-5">
                    {section.paragraphs.map((paragraph, index) => (
                      <p
                        key={index}
                        className="text-charcoal-700 text-base md:text-lg leading-relaxed"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  {section.links && section.links.length > 0 && (
                    <ul className="mt-5 space-y-2">
                      {section.links.map((link) => (
                        <li key={link.href}>
                          {link.href.startsWith('http') ? (
                            <a
                              href={link.href}
                              className="font-semibold text-navy-800 hover:text-brand-red transition-colors"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {link.label} →
                            </a>
                          ) : (
                            <Link
                              href={link.href}
                              className="font-semibold text-navy-800 hover:text-brand-red transition-colors"
                            >
                              {link.label} →
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

              <ProofGallery photos={proofPhotos} heading={`${serviceData.title} photos`} />
              <ProofFallbackPhoto photo={fallbackPhoto} />

              {/* Investment ranges (when SERVICE_DATA has them) */}
              {richServiceData?.investment && showGenericInvestment && (
                <InvestmentRanges
                  startingAt={richServiceData.investment.startingAt}
                  tiers={richServiceData.investment.tiers}
                  note={richServiceData.investment.note}
                />
              )}

              {/* Why this city trusts us */}
              <div className="bg-steel-50 rounded-lg border-t-4 border-brand-red p-7 md:p-9">
                <p className="text-brand-red text-xs uppercase tracking-[0.18em] font-semibold mb-3">
                  Why {cityData.city} homeowners choose Real Elite
                </p>
                <ul className="space-y-3 text-charcoal-700">
                  {trustPoints.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="text-brand-red font-bold flex-shrink-0">·</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Authored FAQs. The schema above only emits when this list does. */}
              {content.faqs && content.faqs.length > 0 && (
                <div>
                  <h2 className="font-heading text-2xl md:text-3xl font-extrabold text-navy-800 mb-6">
                    Questions about {serviceData.title.toLowerCase()} in {cityData.city}
                  </h2>
                  <div className="space-y-3">
                    {content.faqs.map((item) => (
                      <details
                        key={item.question}
                        className="group bg-steel-50 border border-charcoal-100 rounded-lg p-5"
                      >
                        <summary className="cursor-pointer list-none flex items-start justify-between gap-4">
                          <span className="font-heading text-base md:text-lg font-bold text-navy-800">
                            {item.question}
                          </span>
                          <span className="text-brand-red font-bold text-xl leading-none group-open:rotate-45 transition-transform">
                            +
                          </span>
                        </summary>
                        <p className="text-charcoal-700 text-sm md:text-base leading-relaxed mt-4">
                          {item.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </div>
              )}

              {/* Cross-links */}
              <div>
                <h2 className="font-heading text-2xl md:text-3xl font-extrabold text-navy-800 mb-6">
                  Keep exploring
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href={`/services/${serviceData.slug}`}
                    className="group bg-steel-50 hover:bg-navy-800 rounded-md p-5 transition-colors"
                  >
                    <p className="text-[0.65rem] uppercase tracking-[0.15em] font-semibold text-brand-red mb-1">
                      Service overview
                    </p>
                    <p className="font-heading text-base font-bold text-navy-800 group-hover:text-white transition-colors inline-flex items-center gap-1.5">
                      All {serviceData.title}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </p>
                  </Link>
                  <Link
                    href={`/service-areas/${cityData.slug}`}
                    className="group bg-steel-50 hover:bg-navy-800 rounded-md p-5 transition-colors"
                  >
                    <p className="text-[0.65rem] uppercase tracking-[0.15em] font-semibold text-brand-red mb-1">
                      Service area
                    </p>
                    <p className="font-heading text-base font-bold text-navy-800 group-hover:text-white transition-colors inline-flex items-center gap-1.5">
                      All services in {cityData.city}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </p>
                  </Link>
                </div>

                {otherServicesForThisCity.length > 0 && (
                  <div className="mt-8">
                    <p className="text-[0.65rem] uppercase tracking-[0.15em] font-semibold text-charcoal-500 mb-3">
                      Other services in {cityData.city}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {otherServicesForThisCity.map((s) => (
                        <Link
                          key={s.slug}
                          href={`/services/${s.slug}/${cityData.slug}`}
                          className="inline-flex items-center gap-1.5 bg-white border border-charcoal-200 hover:border-brand-red text-navy-800 hover:text-brand-red rounded-md px-3 py-2 text-sm font-medium transition-colors"
                        >
                          {s.title} <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {otherCitiesForThisService.length > 0 && (
                  <div className="mt-8">
                    <p className="text-[0.65rem] uppercase tracking-[0.15em] font-semibold text-charcoal-500 mb-3">
                      {serviceData.title} in other markets
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {otherCitiesForThisService.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/services/${serviceData.slug}/${c.slug}`}
                          className="inline-flex items-center gap-1.5 bg-white border border-charcoal-200 hover:border-brand-red text-navy-800 hover:text-brand-red rounded-md px-3 py-2 text-sm font-medium transition-colors"
                        >
                          {formatAreaPlace(c)} <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky right rail — luxury markets see the design-consultation
                CTA with the project type pre-filled; everyone else gets the
                standard multi-step estimate form. */}
            <div className="lg:col-span-5 xl:col-span-4">
              {LUXURY_CITY_SLUGS.has(city) ? (
                <LuxuryConsultationRail
                  initialService={serviceData.slug}
                  initialProjectType={
                    CONSULTATION_TYPE_FOR_SERVICE[serviceData.slug as FeaturedServiceSlug]
                  }
                />
              ) : (
                <>
                  <QuickVisitForm initialService={serviceData.slug} />
                  <div className="mt-6"><StickyEstimateRail initialService={serviceData.slug} /></div>
                </>
              )}
            </div>
          </div>
        </Container>
      </section>

      {showSitewideClaimBands && <PrecisionProcess />}
      {showSitewideClaimBands && <AssurancesBand />}

      {DeckPermitHoaBlock ? <DeckPermitHoaBlock citySlug={city} /> : null}
      {service === 'basements' ? (
        <FairfaxBasementDetailsNote citySlug={city} surface="service" framed />
      ) : null}

      <ReviewsSection
        reviews={proofReviews}
        eyebrow="Reviews"
        title={
          reviewsMatchCity(proofReviews, city)
            ? `What ${cityData.city} homeowners say.`
            : 'Published reviews.'
        }
        showGoogleRating={Boolean(fallbackReview)}
      />

      {/* Related guides — authored per combo, and rendered ONLY when authored.
          RelatedGuides falls back to the three most recent posts when it is
          handed nothing, which on a hiring page would publish whatever was
          written last. The length check is what keeps that fallback off the
          59 combos with no pairing; fallbackCount={0} is the second lock, so
          neither one silently doing nothing can publish arbitrary articles.
          A slug that does not resolve is caught at build time by
          service-city-content.test.ts rather than degrading to the same
          fallback. */}
      {relatedGuideSlugs.length > 0 && (
        <section className="bg-white py-16 md:py-24">
          <Container size="wide">
            <RelatedGuides slugs={relatedGuideSlugs} fallbackCount={0} />
          </Container>
        </section>
      )}

      {/* Final CTA */}
      <section className="bg-navy-900 text-white py-16 md:py-24">
        <Container size="default" className="text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-extrabold mb-5">
            Ready to start your {cityData.city} project?
          </h2>
          <p className="text-charcoal-300 mb-8 max-w-2xl mx-auto">
            {ctaDescription}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={primaryCta.href}
              className="inline-flex items-center justify-center gap-2 bg-brand-red text-white px-8 py-4 rounded-md font-bold text-sm hover:bg-brand-red-dark transition-colors shadow-lg shadow-navy-950/40"
            >
              {primaryCta.label}
              <ArrowRight className="w-4 h-4" />
            </a>
            <PhoneLink
              location="combo_page_cta"
              className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white px-8 py-4 rounded-md font-bold text-sm hover:bg-white/20 transition-colors"
            >
              Call {BUSINESS.phone}
            </PhoneLink>
          </div>
        </Container>
      </section>
    </>
  );
}
