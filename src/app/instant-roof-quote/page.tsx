import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata, fitTitle } from '@/lib/seo';
import { Satellite, SlidersHorizontal, FileCheck, Phone } from 'lucide-react';
import { BUSINESS } from '@/lib/constants';
import Container from '@/components/shared/Container';
import RoofQuoteTool from '@/components/roof-quote/RoofQuoteTool';
import PhoneLink from '@/components/analytics/PhoneLink';

export const metadata: Metadata = {
  ...buildMetadata({
    path: '/instant-roof-quote',
    title: `Instant Roof Quote | ${BUSINESS.name}`,
    description:
      'Enter your address, pick a material, and see a ballpark roof price in about a minute.',
    keywords: [
      'instant roof quote',
      'roof estimate by address',
      'roof replacement cost calculator',
      'free roof estimate WV VA MD PA',
    ],
  }),
  title: fitTitle(`Instant Roof Quote — Ballpark Price From Your Address | ${BUSINESS.name}`),
  description:
    'Get a ballpark roof replacement range in about a minute — enter your address, pick a shingle, see an estimated range. Family-run across West Virginia, Virginia, Maryland, and Pennsylvania.',
};

const STEPS = [
  {
    icon: Satellite,
    title: 'We measure your roof',
    body: 'Enter your address and we pull the roof size from satellite imagery — no ladder, no appointment.',
  },
  {
    icon: SlidersHorizontal,
    title: 'You pick a material',
    body: 'Choose architectural, designer, or metal — the estimated range updates to match.',
  },
  {
    icon: FileCheck,
    title: 'We confirm it in writing',
    body: 'A project lead follows up after reviewing your request with a free, exact written estimate.',
  },
];

export default function InstantRoofQuotePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-navy-900 text-white pt-16 pb-20 md:pt-24 md:pb-28">
        <Container size="wide">
          <div className="max-w-3xl">
            <p className="text-brand-red-light text-xs uppercase tracking-[0.18em] font-semibold mb-4">
              Instant Roof Quote
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
              Your roof price —
              <br />
              <span className="text-brand-red-light">before we ever climb a ladder.</span>
            </h1>
            <p className="text-charcoal-200 text-lg md:text-xl mt-6 leading-relaxed max-w-2xl">
              Enter your address, pick a material, and see a ballpark range in about a minute. No
              pressure, no obligation — just a real starting number from a family-run
              contractor.
            </p>
            <div className="mt-8">
              <PhoneLink
                location="roof_quote_hero"
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white px-6 py-3 rounded-md font-bold text-sm hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 focus-visible:ring-white/40"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Prefer to talk? Call {BUSINESS.phone}
              </PhoneLink>
            </div>
          </div>
        </Container>
      </section>

      {/* The tool */}
      <section className="bg-charcoal-50 py-14 md:py-20">
        <Container size="default">
          <div className="max-w-2xl mx-auto">
            <RoofQuoteTool />
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section className="bg-white py-16 md:py-24 border-t border-charcoal-100">
        <Container size="wide">
          <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-navy-800 text-center">
            How it works
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-navy-50 text-navy-800 mb-4">
                  <s.icon className="w-7 h-7" />
                </div>
                <p className="text-brand-red text-xs uppercase tracking-[0.18em] font-bold mb-1">
                  Step {i + 1}
                </p>
                <h3 className="font-heading text-lg font-bold text-navy-800 mb-2">{s.title}</h3>
                <p className="text-charcoal-600 text-sm leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
          <p className="text-charcoal-500 text-sm text-center mt-12 max-w-2xl mx-auto leading-relaxed">
            The instant number is a ballpark range, not a contract price. Your written estimate is
            always free, exact, and confirmed on-site — and it&apos;s the only number we ever ask
            you to sign.
          </p>
        </Container>
      </section>

      {/* CTA */}
      <section className="bg-navy-900 text-white py-16 md:py-24">
        <Container size="default" className="text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-extrabold mb-5">
            Rather just talk it through?
          </h2>
          <p className="text-charcoal-300 mb-8 max-w-2xl mx-auto">
            Call us and a project lead will walk your roof options with you — financing included.
          </p>
          <PhoneLink
            location="roof_quote_cta"
            className="inline-flex items-center justify-center gap-2 bg-brand-red text-white px-8 py-4 rounded-md font-bold text-sm hover:bg-brand-red-dark transition-colors shadow-lg shadow-navy-950/40"
          >
            <Phone className="w-4 h-4" />
            Call {BUSINESS.phone}
          </PhoneLink>
          <p className="text-charcoal-400 text-sm mt-8">
            Need a deck range instead?{' '}
            <Link href="/instant-deck-quote" className="text-white underline hover:text-brand-red transition-colors">
              Get an instant deck quote
            </Link>
            {' · '}
            <Link href="/instant-quote" className="text-white underline hover:text-brand-red transition-colors">
              All instant quotes
            </Link>
          </p>
        </Container>
      </section>
    </>
  );
}
