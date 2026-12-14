import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BUSINESS } from '@/lib/constants';
import {
  FIRST_VISIT_DURATION,
  FIRST_VISIT_FAQS,
  FIRST_VISIT_FREE_SENTENCE,
  FIRST_VISIT_HAVE_READY,
  FIRST_VISIT_LOOKS_AT,
  FIRST_VISIT_PATH,
  FREE_FIRST_VISIT_SENTENCE,
} from '@/lib/first-visit';
import Container from '@/components/shared/Container';
import JsonLd from '@/components/seo/JsonLd';
import FAQSchema from '@/components/seo/FAQSchema';
import PhoneLink from '@/components/analytics/PhoneLink';
import { buildBreadcrumbSchema, buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  path: FIRST_VISIT_PATH,
  title: `Your First Visit | ${BUSINESS.name}`,
  description:
    'What happens at your first Real Elite visit: what we look at, how long it takes, what to have ready, and why it is free. We never charge to come out and look.',
  keywords: [
    'free site visit',
    'free remodeling estimate visit',
    'what to expect contractor visit',
    'Real Elite Contracting',
  ],
});

function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="divide-y divide-steel-200 border-y border-steel-200">
      {items.map((item) => (
        <li key={item} className="py-3 text-charcoal-700 flex gap-4">
          <span aria-hidden="true" className="mt-2.5 w-1.5 h-px bg-brand-red flex-shrink-0" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function YourFirstVisitPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', item: BUSINESS.url },
    { name: 'Your first visit', item: `${BUSINESS.url}${FIRST_VISIT_PATH}` },
  ]);

  return (
    <>
      <JsonLd schema={breadcrumb} />
      <FAQSchema items={FIRST_VISIT_FAQS} />

      <section className="bg-navy-900 text-white pt-20 pb-16 md:pt-28 md:pb-24">
        <Container size="wide">
          <div className="max-w-3xl">
            <p className="text-brand-red-light text-xs uppercase tracking-[0.22em] font-semibold mb-5">
              Your first visit
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl leading-[1.04]">
              What happens at your first visit.
            </h1>
            <p className="text-charcoal-300 text-lg md:text-xl mt-7 leading-relaxed">
              A project lead walks the space with you. {FIRST_VISIT_FREE_SENTENCE}
            </p>
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 md:py-24">
        <Container size="wide">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-brand-red text-xs uppercase tracking-[0.22em] font-semibold mb-4">
                What we look at
              </p>
              <h2 className="font-heading text-3xl md:text-4xl text-navy-900 leading-tight">
                The space, the site and your plans.
              </h2>
            </div>
            <div className="lg:col-span-7">
              <CheckList items={FIRST_VISIT_LOOKS_AT} />
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-steel-50 py-16 md:py-24 border-y border-steel-200">
        <Container size="wide">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-brand-red text-xs uppercase tracking-[0.22em] font-semibold mb-4">
                How long it takes
              </p>
              <h2 className="font-heading text-3xl md:text-4xl text-navy-900 leading-tight">
                About an hour for most homes.
              </h2>
              <p className="text-charcoal-600 mt-4 leading-relaxed">{FIRST_VISIT_DURATION}</p>
            </div>
            <div className="lg:col-span-7">
              <h3 className="font-heading text-xl text-navy-900 mb-4">What to have ready</h3>
              <div className="bg-white rounded-md px-5">
                <CheckList items={FIRST_VISIT_HAVE_READY} />
              </div>
              <p className="text-sm text-charcoal-500 mt-4 leading-relaxed">
                None of this is required. Come as you are and we will work with what you have.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 md:py-24">
        <Container size="default">
          <div className="max-w-3xl">
            <p className="text-brand-red text-xs uppercase tracking-[0.22em] font-semibold mb-4">
              The cost
            </p>
            <h2 className="font-heading text-3xl md:text-4xl text-navy-900 leading-tight">
              The visit is free.
            </h2>
            <p className="text-charcoal-600 mt-4 leading-relaxed">
              {FIRST_VISIT_FREE_SENTENCE} {FREE_FIRST_VISIT_SENTENCE} After the visit you get a
              written estimate. We visit homes across West Virginia, Virginia, Maryland and
              Pennsylvania.
            </p>
          </div>
          <div className="max-w-3xl mt-12">
            <h2 className="font-heading text-2xl md:text-3xl text-navy-900">Common questions</h2>
            <dl className="mt-5 divide-y divide-steel-200 border-y border-steel-200">
              {FIRST_VISIT_FAQS.map((item) => (
                <div key={item.question} className="py-4">
                  <dt className="font-semibold text-navy-900">{item.question}</dt>
                  <dd className="text-charcoal-600 mt-1 leading-relaxed">{item.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      <section className="bg-navy-900 text-white py-16 md:py-24">
        <Container size="default">
          <div className="max-w-2xl">
            <p className="text-brand-red-light text-xs uppercase tracking-[0.22em] font-semibold mb-4">
              Free site visit
            </p>
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl leading-[1.05]">
              Ready to set up your visit?
            </h2>
            <p className="text-charcoal-300 mt-5 leading-relaxed">
              Send a few details, or call{' '}
              <PhoneLink location="first_visit_cta" className="underline">
                {BUSINESS.phone}
              </PhoneLink>
              .
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link
                href="/contact#estimate"
                className="inline-flex items-center gap-2 bg-white text-navy-900 px-7 py-4 rounded-md font-semibold text-sm hover:bg-brand-red-light transition-colors focus-ring-on-navy"
              >
                Request a free site visit
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/process"
                className="inline-flex items-center gap-2 border border-white/35 text-white px-7 py-4 rounded-md font-semibold text-sm hover:bg-white/10 transition-colors focus-ring-on-navy"
              >
                See the full process
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
