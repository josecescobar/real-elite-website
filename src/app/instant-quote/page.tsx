import type { Metadata } from 'next';
import Link from 'next/link';
import { Home, Fence, ArrowRight, Phone } from 'lucide-react';
import { buildMetadata } from '@/lib/seo';
import { BUSINESS } from '@/lib/constants';
import Container from '@/components/shared/Container';
import PhoneLink from '@/components/analytics/PhoneLink';

export const metadata: Metadata = buildMetadata({
  path: '/instant-quote',
  title: `Instant Quote — Roof or Deck | ${BUSINESS.name}`,
  description:
    'Open the existing roof quote, or plan a deck size and material. No deck price is shown. Family-run across West Virginia, Virginia, Maryland, and Pennsylvania. The site visit is free.',
  keywords: [
    'instant quote',
    'instant roof quote',
    'instant deck quote',
    'free estimate WV VA MD PA',
  ],
});

const TOOLS = [
  {
    icon: Home,
    eyebrow: 'Roofing',
    title: 'Instant Roof Quote',
    body: 'Enter your address. We measure the roof from satellite imagery, you pick a shingle, and you see a ballpark range.',
    href: '/instant-roof-quote',
  },
  {
    icon: Fence,
    eyebrow: 'Decks',
    title: 'Deck planner',
    body: 'Enter the size and material you have in mind. No price is shown. The written estimate is free and confirmed on a site visit.',
    href: '/instant-deck-quote',
  },
];

export default function InstantQuotePage() {
  return (
    <>
      <section className="bg-navy-900 text-white pt-16 pb-20 md:pt-24 md:pb-28">
        <Container size="wide">
          <div className="max-w-3xl">
            <p className="text-brand-red-light text-xs uppercase tracking-[0.18em] font-semibold mb-4">
              Instant Quote
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
              A ballpark range —
              <br />
              <span className="text-brand-red-light">in about a minute.</span>
            </h1>
            <p className="text-charcoal-200 text-lg md:text-xl mt-6 leading-relaxed max-w-2xl">
              The roof tool still shows its existing ballpark range. The deck planner does not
              show a price and does not send your details. The written estimate is free and
              confirmed on a site visit.
            </p>
          </div>
        </Container>
      </section>

      <section className="bg-charcoal-50 py-16 md:py-24">
        <Container size="wide">
          <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
            {TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex flex-col rounded-lg border border-charcoal-100 bg-white p-7 shadow-sm transition-shadow hover:shadow-md focus-ring"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-navy-50 text-navy-800 mb-5">
                  <tool.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="text-brand-red text-xs uppercase tracking-[0.18em] font-bold mb-2">
                  {tool.eyebrow}
                </p>
                <h2 className="font-heading text-2xl font-extrabold text-navy-800 mb-3">{tool.title}</h2>
                <p className="text-charcoal-600 leading-relaxed flex-1">{tool.body}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand-red">
                  Open the tool
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-navy-900 text-white py-16 md:py-24">
        <Container size="default" className="text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-extrabold mb-5">
            Rather just talk it through?
          </h2>
          <p className="text-charcoal-300 mb-8 max-w-2xl mx-auto">
            Call us and a project lead will walk the project with you. The site visit is free
            across West Virginia, Virginia, Maryland, and Pennsylvania.
          </p>
          <PhoneLink
            location="instant_quote_cta"
            className="inline-flex items-center justify-center gap-2 bg-brand-red text-white px-8 py-4 rounded-md font-bold text-sm hover:bg-brand-red-dark transition-colors shadow-lg shadow-navy-950/40"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            Call {BUSINESS.phone}
          </PhoneLink>
        </Container>
      </section>
    </>
  );
}
