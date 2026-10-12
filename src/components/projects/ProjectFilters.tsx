'use client';

import { useLayoutEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export type ProjectFilterOption = { slug: string; label: string };

/**
 * Service wins over city, matching the old server filter. An unknown query
 * shows every project.
 */
export function selectedProjectFacet(
  service: string | null,
  city: string | null,
  serviceFacets: readonly string[],
  cityFacets: readonly string[],
): { service: string | null; city: string | null } {
  const activeService = service && serviceFacets.includes(service) ? service : null;
  const activeCity = !activeService && city && cityFacets.includes(city) ? city : null;
  return { service: activeService, city: activeCity };
}

function applyProjectFilter(facet: { service: string | null; city: string | null }) {
  document.querySelectorAll<HTMLElement>('[data-project-services]').forEach((card) => {
    const services = (card.getAttribute('data-project-services') ?? '').split(/\s+/).filter(Boolean);
    const show = facet.service
      ? services.includes(facet.service)
      : facet.city
        ? card.getAttribute('data-project-city') === facet.city
        : true;
    card.toggleAttribute('hidden', !show);
  });
}

export function ProjectFilterFallback({
  services,
  cities,
}: {
  services: readonly ProjectFilterOption[];
  cities: readonly ProjectFilterOption[];
}) {
  return <ProjectFilterRow services={services} cities={cities} activeService={null} activeCity={null} />;
}

export function ProjectFilterChips({
  services,
  cities,
}: {
  services: readonly ProjectFilterOption[];
  cities: readonly ProjectFilterOption[];
}) {
  const params = useSearchParams();
  const active = selectedProjectFacet(
    params.get('service'),
    params.get('city'),
    services.map((service) => service.slug),
    cities.map((city) => city.slug),
  );

  useLayoutEffect(() => {
    applyProjectFilter(active);
  }, [active.service, active.city]);

  return (
    <ProjectFilterRow
      services={services}
      cities={cities}
      activeService={active.service}
      activeCity={active.city}
    />
  );
}

function ProjectFilterRow({
  services,
  cities,
  activeService,
  activeCity,
}: {
  services: readonly ProjectFilterOption[];
  cities: readonly ProjectFilterOption[];
  activeService: string | null;
  activeCity: string | null;
}) {
  return (
    <div className="chip-row mb-10" role="group" aria-label="Filter projects">
      <FacetChip href="/projects" label="All" active={!activeService && !activeCity} />
      {services.map((service) => (
        <FacetChip
          key={`s-${service.slug}`}
          href={`/projects?service=${service.slug}`}
          label={service.label}
          active={activeService === service.slug}
        />
      ))}
      {cities.map((city) => (
        <FacetChip
          key={`c-${city.slug}`}
          href={`/projects?city=${city.slug}`}
          label={city.label}
          active={activeCity === city.slug}
        />
      ))}
    </div>
  );
}

function FacetChip({ href, label, active }: { href: string; label: string; active: boolean }) {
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
