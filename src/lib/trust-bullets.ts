import { getServiceArea, type ServiceArea } from '@/lib/constants';
import { paHicRegistrationLine } from '@/lib/claims';

const WASHINGTON_COUNTY_MD = new Set(['Hagerstown', 'Boonsboro', 'Sharpsburg', 'Williamsport']);

/**
 * Positive service-area line for Maryland pages. No license sentence either way.
 * `county` is the parent county name when the catalog has one, so a Montgomery
 * or Howard town is not described as Frederick County.
 */
export function mdServingLine(city: string, county?: string): string {
  if (WASHINGTON_COUNTY_MD.has(city)) {
    return `Serving ${city} and Washington County, Maryland.`;
  }
  if (city === 'Mount Airy') {
    return 'Serving Mount Airy, on the Frederick and Carroll county line in Maryland.';
  }
  if (city === 'Frederick') {
    return 'Serving Frederick and Frederick County, Maryland.';
  }
  if (city === 'Montgomery County') return 'Serving Montgomery County, Maryland.';
  if (city === 'Howard County') return 'Serving Howard County, Maryland.';
  if (city === 'Woodbine') {
    return 'Serving Woodbine, Maryland. The parcel decides Howard County or Carroll County.';
  }
  if (county) return `Serving ${city} in ${county}, Maryland.`;
  return `Serving ${city} and Frederick County, Maryland.`;
}

export type TrustBullet = {
  text: string;
  claims: readonly string[];
};

/** Only substantiated credentials and scope questions belong in this shared block. */
export function trustBullets(
  city: string,
  serviceTitle: string,
  state: string,
  county?: string,
): readonly TrustBullet[] {
  return [
    { text: 'Family-run remodeling and exterior contracting.', claims: [] },
    { text: `Discuss the scope of your ${city} ${serviceTitle.toLowerCase()} project at the estimate.`, claims: [] },
    {
      text: state === 'MD'
        ? mdServingLine(city, county)
        : state === 'VA'
          ? 'Virginia Class A Contractor 2705198604 (HIC) — residential home improvement.'
          : state === 'PA'
            ? paHicRegistrationLine()
            : 'WV Contractor License WV062432.',
      claims: [],
    },
  ];
}

export function selectTrustBullets(area: ServiceArea, _serviceSlug: string, serviceTitle: string): string[] {
  const parent = area.parent ? getServiceArea(area.parent) : null;
  const county = parent?.state === 'MD' ? parent.city : undefined;
  return trustBullets(area.city, serviceTitle, area.state, county).map((bullet) => bullet.text);
}
