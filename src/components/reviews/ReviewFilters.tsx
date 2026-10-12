'use client';

import { useLayoutEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export type ReviewFilterOption = { slug: string; label: string };

/** Same rule the server used: an unknown service query shows every review. */
export function selectedReviewService(
  requested: string | null,
  reviewedServices: readonly string[],
): string | null {
  return requested && reviewedServices.includes(requested) ? requested : null;
}

function applyReviewFilter(active: string | null) {
  document.querySelectorAll<HTMLElement>('[data-review-service]').forEach((card) => {
    const show = !active || card.getAttribute('data-review-service') === active;
    card.toggleAttribute('hidden', !show);
  });
}

export function ReviewFilterFallback({ services }: { services: readonly ReviewFilterOption[] }) {
  return <ReviewFilterRow services={services} active={null} />;
}

export function ReviewFilterChips({ services }: { services: readonly ReviewFilterOption[] }) {
  const requested = useSearchParams().get('service');
  const active = selectedReviewService(
    requested,
    services.map((service) => service.slug),
  );

  useLayoutEffect(() => {
    applyReviewFilter(active);
  }, [active]);

  return <ReviewFilterRow services={services} active={active} />;
}

function ReviewFilterRow({
  services,
  active,
}: {
  services: readonly ReviewFilterOption[];
  active: string | null;
}) {
  return (
    <div
      className="mt-8 flex flex-wrap justify-center gap-2"
      role="group"
      aria-label="Filter reviews by service"
    >
      <FilterChip href="/reviews" label="All" active={!active} />
      {services.map((service) => (
        <FilterChip
          key={service.slug}
          href={`/reviews?service=${service.slug}`}
          label={service.label}
          active={active === service.slug}
        />
      ))}
    </div>
  );
}

function FilterChip({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'true' : undefined}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-ring ${
        active
          ? 'bg-navy-800 text-white'
          : 'bg-white text-navy-800 border border-charcoal-200 hover:border-navy-400'
      }`}
    >
      {label}
    </Link>
  );
}
