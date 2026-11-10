import Link from 'next/link';
import { Zap, ClipboardCheck, Compass, Phone, ArrowRight } from 'lucide-react';
import Container from '@/components/shared/Container';
import AssurancesBand from '@/components/home/AssurancesBand';
import MultiStepEstimateForm from '@/components/shared/MultiStepEstimateForm';
import { buildMetadata } from '@/lib/seo';
import { BUSINESS } from '@/lib/constants';
import PhoneLink from '@/components/analytics/PhoneLink';

export const metadata = buildMetadata({
  path: '/estimate',
  title: `Get an Estimate | ${BUSINESS.name}`,
  description:
    'Start with an instant roof quote, an instant deck quote, a free written estimate, or a design consultation. Serving West Virginia, Virginia, Maryland, and Pennsylvania. The site visit is free.',
  keywords: ['free estimate', 'roofing quote', 'remodeling estimate', 'design consultation', 'Eastern Panhandle contractor'],
});

const PATHS = [
  {
    href: '/instant-quote',
    icon: Zap,
    eyebrow: 'Fastest',
    title: 'Instant Quote',
    forWho: 'A roof or a deck',
    body: 'See a ballpark range in about a minute. Pick the roof tool or the deck tool. The range is not a contract price, and the site visit stays free.',
    cta: 'Start an instant quote',
    featured: false,
  },
  {
    href: '/instant-roof-quote',
    icon: Zap,
    eyebrow: 'Roofing',
    title: 'Instant Roof Quote',
    forWho: 'Replacing or repairing a roof',
    body: 'Enter your address and get a ballpark range in about 60 seconds, measured from satellite imagery — no ladder, no appointment.',
    cta: 'Start my roof quote',
    featured: false,
  },
  {
    href: '/instant-deck-quote',
    icon: Zap,
    eyebrow: 'Decks',
    title: 'Instant Deck Quote',
    forWho: 'A new deck or outdoor living space',
    body: 'Enter the size you have in mind, pick a material, and see a ballpark range in about a minute. The written estimate is confirmed on a free site visit.',
    cta: 'Start my deck quote',
    featured: false,
  },
  {
    href: '/contact#estimate',
    icon: ClipboardCheck,
    eyebrow: 'Most popular',
    title: 'Free Written Estimate',
    forWho: 'Any project — remodels, decks, siding, additions',
    body: 'Tell us about your project in about 60 seconds. A real project lead reviews it and reaches out after reviewing your request to schedule a free on-site estimate.',
    cta: 'Get my free estimate',
    featured: true,
  },
  {
    href: '/design-consultation',
    icon: Compass,
    eyebrow: 'High-end renovations',
    title: 'Design Consultation',
    forWho: 'Kitchens, primary suites & whole-home in NoVA ($50k+)',
    body: 'A private phone consultation for premium, design-led renovations across Loudoun, Fairfax, and Alexandria. Pick a window and we call you.',
    cta: 'Request a consultation',
    featured: false,
  },
];

export default function EstimateHubPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-navy-900 text-white pt-16 pb-14 md:pt-24 md:pb-20">
        <Container size="wide">
          <div className="max-w-3xl">
            <p className="text-brand-red-light text-xs uppercase tracking-[0.18em] font-semibold mb-4">
              Get an Estimate
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
              Start the right way for your project.
            </h1>
            <p className="text-charcoal-200 text-lg md:text-xl mt-6 leading-relaxed max-w-2xl">
              Pick the path that fits the project. A real person responds after reviewing your
              request, never a call center. The site visit is free.
            </p>
          </div>
        </Container>
      </section>

      {/* Paths */}
      <section className="bg-steel-50 py-14 md:py-20">
        <Container size="wide">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PATHS.map((path) => {
              const Icon = path.icon;
              return (
                <Link
                  key={path.href}
                  href={path.href}
                  className={`group flex flex-col rounded-lg p-7 md:p-8 transition-all focus-ring ${
                    path.featured
                      ? 'bg-navy-900 text-white shadow-xl ring-2 ring-brand-red lg:-translate-y-2'
                      : 'bg-white text-navy-800 shadow-sm hover:shadow-md border border-charcoal-100'
                  }`}
                >
                  <span
                    className={`inline-flex w-12 h-12 items-center justify-center rounded-md mb-5 ${
                      path.featured ? 'bg-brand-red text-white' : 'bg-navy-800 text-white'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </span>
                  <p
                    className={`text-[0.65rem] font-bold uppercase tracking-[0.18em] mb-2 ${
                      path.featured ? 'text-brand-red-light' : 'text-brand-red'
                    }`}
                  >
                    {path.eyebrow}
                  </p>
                  <h2 className="font-heading text-2xl font-extrabold mb-1">{path.title}</h2>
                  <p
                    className={`text-sm font-semibold mb-4 ${
                      path.featured ? 'text-charcoal-200' : 'text-charcoal-500'
                    }`}
                  >
                    {path.forWho}
                  </p>
                  <p
                    className={`text-[0.95rem] leading-relaxed flex-1 ${
                      path.featured ? 'text-charcoal-200' : 'text-charcoal-600'
                    }`}
                  >
                    {path.body}
                  </p>
                  <span
                    className={`mt-6 inline-flex items-center gap-2 font-bold text-sm ${
                      path.featured ? 'text-white' : 'text-brand-red'
                    }`}
                  >
                    {path.cta}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Phone fallback */}
          <div className="mt-10 text-center">
            <p className="text-charcoal-600">
              Prefer to talk it through?{' '}
              <PhoneLink
                location="estimate_page"
                className="inline-flex items-center gap-1.5 font-bold text-navy-800 hover:text-brand-red transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call {BUSINESS.phone}
              </PhoneLink>
            </p>
          </div>
        </Container>
      </section>

      <section id="estimate-form" className="bg-white py-16 md:py-24 scroll-mt-24">
        <Container>
          <div className="max-w-3xl mx-auto">
            <p className="text-brand-red text-xs uppercase tracking-[0.18em] font-semibold mb-3">
              Free written estimate
            </p>
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-navy-800 mb-8">
              Tell us about the project.
            </h2>
            <MultiStepEstimateForm />
          </div>
        </Container>
      </section>

      <AssurancesBand />
    </>
  );
}
