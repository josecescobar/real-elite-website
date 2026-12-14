import { SERVICE_AREA_CATALOG } from '@/lib/constants';

/**
 * Display metadata for the regions drawn on the service-area map. `slug` matches
 * the region slugs in src/data/service-area-map.ts (generated) and the values
 * returned by lookupServedCounty. `pageSlug` is the existing
 * /service-areas/<slug> page that represents the region; tests assert it is an
 * active SERVICE_AREA_CATALOG row so the map never links to a 404.
 */
export type MapRegion = {
  slug: string;
  label: string;
  state: 'VA' | 'MD' | 'WV' | 'PA';
  pageSlug: string;
};

export const MAP_REGIONS: readonly MapRegion[] = [
  { slug: 'loudoun-county-va', label: 'Loudoun County', state: 'VA', pageSlug: 'loudoun-county-va' },
  { slug: 'fairfax-county-va', label: 'Fairfax County', state: 'VA', pageSlug: 'fairfax-county-va' },
  { slug: 'arlington-county-va', label: 'Arlington County', state: 'VA', pageSlug: 'arlington-va' },
  { slug: 'prince-william-county-va', label: 'Prince William County', state: 'VA', pageSlug: 'prince-william-county-va' },
  { slug: 'manassas-city-va', label: 'City of Manassas', state: 'VA', pageSlug: 'manassas-va' },
  { slug: 'alexandria-city-va', label: 'City of Alexandria', state: 'VA', pageSlug: 'alexandria-va' },
  { slug: 'fauquier-county-va', label: 'Fauquier County', state: 'VA', pageSlug: 'warrenton-va' },
  { slug: 'frederick-county-va', label: 'Frederick County and Winchester', state: 'VA', pageSlug: 'winchester-va' },
  { slug: 'clarke-county-va', label: 'Clarke County', state: 'VA', pageSlug: 'berryville-va' },
  { slug: 'montgomery-county-md', label: 'Montgomery County', state: 'MD', pageSlug: 'montgomery-county-md' },
  { slug: 'howard-county-md', label: 'Howard County', state: 'MD', pageSlug: 'howard-county-md' },
  { slug: 'frederick-county-md', label: 'Frederick County', state: 'MD', pageSlug: 'frederick-md' },
  { slug: 'washington-county-md', label: 'Washington County', state: 'MD', pageSlug: 'hagerstown-md' },
  { slug: 'berkeley-county-wv', label: 'Berkeley County', state: 'WV', pageSlug: 'martinsburg-wv' },
  { slug: 'jefferson-county-wv', label: 'Jefferson County', state: 'WV', pageSlug: 'charles-town-wv' },
  { slug: 'morgan-county-wv', label: 'Morgan County', state: 'WV', pageSlug: 'berkeley-springs-wv' },
  { slug: 'franklin-county-pa', label: 'Franklin County', state: 'PA', pageSlug: 'chambersburg-pa' },
];

export function regionBySlug(slug: string): MapRegion | undefined {
  return MAP_REGIONS.find((r) => r.slug === slug);
}

/** True when the page a region links to is an active catalog row. */
export function regionPageIsActive(region: MapRegion): boolean {
  return SERVICE_AREA_CATALOG.some((a) => a.slug === region.pageSlug && a.status === 'active');
}
