'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import PhoneLink from '@/components/analytics/PhoneLink';
import BookEstimateVisitButton from '@/components/booking/BookEstimateVisitButton';
import { BUSINESS } from '@/lib/constants';
import { bookingUrlFromEnv, parseBookingUrl } from '@/lib/booking';
import { lookupMultiCountyTown, lookupServedCounty } from '@/lib/county-lookup-served';
import { regionBySlug } from '@/lib/service-area-map-regions';

type Result =
  | { kind: 'idle' }
  | { kind: 'empty' }
  | { kind: 'served'; region: string }
  | { kind: 'town'; pageSlug: string; label: string; state: string }
  | { kind: 'unknown' };

export function checkArea(raw: string): Result {
  const value = raw.trim();
  if (!value) return { kind: 'empty' };
  const input = /^\d{5}(?:-\d{4})?$/.test(value) ? { zip: value } : { town: value };
  const region = lookupServedCounty(input);
  if (region !== 'unknown' && regionBySlug(region)) return { kind: 'served', region };
  const town = 'town' in input ? lookupMultiCountyTown(input) : null;
  return town ? { kind: 'town', ...town } : { kind: 'unknown' };
}

function BookOrEstimate() {
  const hasBooking = parseBookingUrl(bookingUrlFromEnv()) !== null;
  return hasBooking ? (
    <BookEstimateVisitButton surface="light" />
  ) : (
    <Link
      href="/contact#estimate"
      className="inline-flex w-full sm:w-auto items-center justify-center px-7 py-3.5 rounded-md font-bold text-sm bg-brand-red text-white hover:bg-brand-red-dark"
    >
      Book a free estimate visit
    </Link>
  );
}

/**
 * ZIP/town checker beside the map. Wraps the (server-rendered) map in a div
 * whose data-active attribute is the matched county, so the map can highlight
 * it with CSS only. Unknown ZIPs and towns are never a hard no.
 */
export default function ServiceAreaFinder({ children }: { children: ReactNode }) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<Result>({ kind: 'idle' });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setResult(checkArea(value));
  }

  const region = result.kind === 'served' ? regionBySlug(result.region) : undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
      <div data-active={result.kind === 'served' ? result.region : ''}>{children}</div>
      <div className="bg-white border border-charcoal-100 rounded-lg p-6 shadow-sm">
        <h2 className="font-heading text-2xl md:text-3xl font-extrabold text-navy-800">
          Do you serve my area?
        </h2>
        <p className="text-charcoal-600 mt-2 text-sm">
          Enter your ZIP code or town. Free estimate visits, always.
        </p>
        <form onSubmit={onSubmit} className="mt-5" noValidate>
          <label htmlFor="svc-area-input" className="block text-sm font-semibold text-navy-800 mb-1.5">
            ZIP code or town
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="svc-area-input"
              name="area"
              type="text"
              inputMode="text"
              autoComplete="postal-code"
              placeholder="e.g. 20175 or Leesburg"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-describedby="svc-area-result"
              className="flex-1 min-w-0 rounded-md border border-charcoal-300 px-4 py-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-md font-bold text-sm bg-[#011B33] text-white hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#011B33]"
            >
              Check my area
            </button>
          </div>
        </form>

        <div id="svc-area-result" role="status" aria-live="polite" className="mt-5">
          {result.kind === 'empty' && (
            <p className="text-sm text-charcoal-700">Type a ZIP code or town to check.</p>
          )}
          {result.kind === 'served' && region && (
            <div className="rounded-md border border-[#D6B285] bg-[#faf5ec] p-4">
              <p className="font-heading text-xl font-extrabold text-navy-800">Yes, we come to you.</p>
              <p className="text-sm text-charcoal-700 mt-1">
                {region.label}, {region.state} is in our service area.{' '}
                <Link href={`/service-areas/${region.pageSlug}`} className="underline font-semibold">
                  See the {region.label} page
                </Link>
                .
              </p>
              <div className="mt-4">
                <BookOrEstimate />
              </div>
            </div>
          )}
          {result.kind === 'town' && (
            <div className="rounded-md border border-[#D6B285] bg-[#faf5ec] p-4">
              <p className="font-heading text-xl font-extrabold text-navy-800">Yes, we come to you.</p>
              <p className="text-sm text-charcoal-700 mt-1">
                {result.label}, {result.state} is in our service area.{' '}
                <Link href={`/service-areas/${result.pageSlug}`} className="underline font-semibold">
                  See the {result.label} page
                </Link>
                .
              </p>
              <div className="mt-4">
                <BookOrEstimate />
              </div>
            </div>
          )}
          {result.kind === 'unknown' && (
            <div className="rounded-md border border-charcoal-200 bg-steel-50 p-4">
              <p className="font-heading text-xl font-extrabold text-navy-800">Not sure yet.</p>
              <p className="text-sm text-charcoal-700 mt-1">
                Call{' '}
                <PhoneLink location="service_area_checker" className="underline font-semibold">
                  {BUSINESS.phone}
                </PhoneLink>{' '}
                or book and we&apos;ll confirm. If your project is nearby, we&apos;ll tell you upfront.
              </p>
              <div className="mt-4">
                <BookOrEstimate />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
