'use client';

import { usePathname } from 'next/navigation';
import { FAUQUIER_HUB_PATH } from '@/lib/navigation';
import Link from 'next/link';
import { CONTRACTOR_LICENSES } from '@/lib/claims';
import Image from 'next/image';
import {
  BUSINESS,
  NAV_LINKS,
  UTILITY_LINKS,
  PRIMARY_SERVICE_AREAS,
  SECONDARY_SERVICE_AREAS,
  VERIFIED_PROFILE_URLS,
} from '@/lib/constants';
import TrackedLink from '@/components/analytics/TrackedLink';
import { ANALYTICS_EVENTS } from '@/lib/analytics-events';
import PhoneLink from '@/components/analytics/PhoneLink';

/**
 * Every platform the footer can show. An entry renders only if its URL is in
 * `VERIFIED_PROFILE_URLS` — the same gate the LocalBusiness `sameAs` uses — so
 * the footer and the structured data can never disagree about which profiles
 * this business claims. Removing a URL from the verified set withdraws it from
 * both at once.
 *
 * Adding a NEW platform takes two edits, and this is the one people forget:
 * the URL in `VERIFIED_PROFILE_URLS`, AND an entry here with its icon. A URL
 * on its own reaches `sameAs` but has nothing to render in the footer.
 */
const SOCIAL_LINKS = [
  {
    label: 'Facebook',
    href: BUSINESS.social.facebook,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: BUSINESS.social.instagram,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'Google Reviews',
    href: BUSINESS.social.google,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15l-4-4 1.41-1.41L11 14.17l6.59-6.59L19 9l-8 8z" />
      </svg>
    ),
  },
].filter((link) => (VERIFIED_PROFILE_URLS as readonly string[]).includes(link.href));

const FEATURED_FOOTER_SERVICES = [
  { label: 'Bathroom Remodeling', href: '/services/bathrooms' },
  { label: 'Kitchen Remodeling', href: '/services/kitchens' },
  { label: 'Basement Finishing', href: '/services/basements' },
  { label: 'Whole-Home Remodeling', href: '/services/remodeling' },
  { label: 'Home Additions', href: '/services/additions' },
  { label: 'Roofing', href: '/services/roofing' },
  { label: 'Siding & Stone', href: '/services/siding' },
  { label: 'Decks', href: '/services/decks' },
  { label: 'Outdoor Living', href: '/services/outdoor-living' },
  { label: 'Stairs & Railings', href: '/services/stairs' },
];

export default function Footer() {
  const isFauquierHub = usePathname() === FAUQUIER_HUB_PATH;
  const services = isFauquierHub
    ? FEATURED_FOOTER_SERVICES.filter((service) => [
      '/services/bathrooms', '/services/kitchens', '/services/basements',
      '/services/additions', '/services/decks',
    ].includes(service.href))
    : FEATURED_FOOTER_SERVICES;
  const currentYear = new Date().getFullYear();
  const featuredAreas = [
    // The region leads: it is the only row at region altitude and the hub the
    // Northern Virginia town pages link up to, so it needs a site-wide entry
    // rather than being reachable only from its children.
    { city: 'Northern Virginia', state: 'VA', slug: 'northern-virginia' },
    // County hubs for the Maryland and Fairfax markets. The footer is on
    // every page, so this is the only site-wide link those hubs get.
    { city: 'Fairfax County', state: 'VA', slug: 'fairfax-county-va' },
    { city: 'Montgomery County', state: 'MD', slug: 'montgomery-county-md' },
    { city: 'Howard County', state: 'MD', slug: 'howard-county-md' },
    { city: 'Frederick', state: 'MD', slug: 'frederick-md' },
    { city: 'Hagerstown', state: 'MD', slug: 'hagerstown-md' },
    { city: 'Winchester', state: 'VA', slug: 'winchester-va' },
    { city: 'Leesburg', state: 'VA', slug: 'leesburg-va' },
    ...PRIMARY_SERVICE_AREAS.slice(0, 3),
    ...SECONDARY_SERVICE_AREAS.slice(0, 1),
  ];

  return (
    <footer className="bg-navy-900 text-charcoal-300">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16">
        {/* Main 4-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand + contact */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Image
                src="/images/logo.png"
                alt="Real Elite Contracting Logo"
                width={56}
                height={56}
                className="w-12 h-12"
              />
              <div className="font-heading text-white font-bold text-lg leading-tight">
                Real Elite
                <span className="block text-[0.6rem] tracking-[0.18em] uppercase text-charcoal-400 font-medium mt-0.5">
                  Contracting
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-4">
              Premium remodeling and exterior contracting across the WV–MD–VA region.
              Family-run. Built with military precision.
            </p>
            <p className="text-sm">
              <PhoneLink
                location="footer"
                className="block hover:text-white transition-colors font-semibold"
              >
                {BUSINESS.phone}
              </PhoneLink>
              <TrackedLink
                href={`mailto:${BUSINESS.email}`}
                eventName={ANALYTICS_EVENTS.emailClick}
                eventParams={{ location: 'footer' }}
                className="block hover:text-white transition-colors mt-1"
              >
                {BUSINESS.email}
              </TrackedLink>
              <span className="block text-xs text-charcoal-400 mt-2">{BUSINESS.hours}</span>
            </p>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-heading text-white font-bold text-sm uppercase tracking-[0.15em] mb-4">
              Services
            </h3>
            <ul className="space-y-2 text-sm">
              {services.map((service) => (
                <li key={service.href}>
                  <Link
                    href={service.href}
                    className="min-h-11 inline-flex items-center hover:text-white transition-colors"
                  >
                    {service.label}
                  </Link>
                </li>
              ))}
              <li>
                  <Link href="/services" className="min-h-11 inline-flex items-center text-white font-semibold hover:text-brand-red-light transition-colors">
                  All Services →
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Areas */}
          <div>
            <h3 className="font-heading text-white font-bold text-sm uppercase tracking-[0.15em] mb-4">
              Service Areas
            </h3>
            <ul className="space-y-2 text-sm">
              {featuredAreas.map((area) => (
                <li key={area.slug}>
                  <Link
                    href={'href' in area && area.href ? area.href : `/service-areas/${area.slug}`}
                    className="min-h-11 inline-flex items-center hover:text-white transition-colors"
                  >
                    {area.slug === 'northern-virginia' ? area.city : `${area.city}, ${area.state}`}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/service-areas" className="min-h-11 inline-flex items-center text-white font-semibold hover:text-brand-red-light transition-colors">
                  All Areas →
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-heading text-white font-bold text-sm uppercase tracking-[0.15em] mb-4">
              Company
            </h3>
            <ul className="space-y-2 text-sm">
              {NAV_LINKS.filter((l) => l.label !== 'Services' && l.label !== 'Service Areas').map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="min-h-11 inline-flex items-center hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
              {UTILITY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="min-h-11 inline-flex items-center hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="flex gap-3 mt-6">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-md text-charcoal-300 hover:text-white hover:bg-navy-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 focus-visible:ring-navy-400"
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Utility row */}
        <div className="mt-12 pt-8 border-t border-navy-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          {/* suppressHydrationWarning: prebuilt HTML can carry last year's date after New Year */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-charcoal-400">
            <p suppressHydrationWarning>
              &copy; {currentYear} {BUSINESS.name}.
              {!isFauquierHub && <span className="block mt-2">{CONTRACTOR_LICENSES.summary}</span>}
            </p>
            <Link className="min-h-11 inline-flex items-center underline underline-offset-2 hover:text-white transition-colors" href="/privacy">
              Privacy Policy
            </Link>
            <Link className="min-h-11 inline-flex items-center underline underline-offset-2 hover:text-white transition-colors" href="/sms-terms">
              Terms & Conditions
            </Link>
          </div>
          <p className="text-charcoal-300 uppercase tracking-[0.15em] font-semibold">
            Family-Run · Built With Military Precision
          </p>
        </div>
      </div>
    </footer>
  );
}
