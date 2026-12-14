import { COUNTIES, search } from './county-lookup';

/**
 * Extra served areas for the public "Do you serve my area?" checker. Kept in this
 * module, apart from county-lookup.ts, so lookupCounty (lead and analytics
 * regions, bundled on every page) is unchanged and the extra tables only load
 * with the checker. Towns are active rows of SERVICE_AREA_CATALOG
 * (constants.ts). ZIPs are only those the repo's own area copy already ties to
 * the named place (constants.ts / service-city-content.ts); no other ZIPs are
 * assumed, so everything else stays "unknown" rather than a hard no.
 * Staged markets (Stephens City, Middletown VA, Herndon) are left out.
 */
const EXTRA_COUNTIES = [
  { region: 'fairfax-county-va', towns: ['Fairfax', 'Falls Church'], zips: ['22015', '22030', '22031', '22032', '20151'] },
  { region: 'prince-william-county-va', towns: [], zips: ['22191', '22192', '20143'] },
  { region: 'manassas-city-va', towns: ['Manassas'], zips: [] },
  { region: 'alexandria-city-va', towns: ['Alexandria'], zips: [] },
  { region: 'fauquier-county-va', towns: ['Delaplane'], zips: [] },
  { region: 'frederick-county-va', towns: ['Winchester'], zips: ['22601'] },
  { region: 'clarke-county-va', towns: ['Berryville'], zips: ['22611'] },
  { region: 'montgomery-county-md', towns: [], zips: ['20815', '20818', '20832', '20833', '20837', '20861', '20878', '20895'] },
  { region: 'howard-county-md', towns: ['Dayton', 'Highland'], zips: ['20777', '21042', '21043', '21104', '21737', '21794'] },
  { region: 'frederick-county-md', towns: ['Frederick', 'Adamstown', 'Brunswick', 'Ijamsville', 'Middletown', 'Monrovia', 'Myersville', 'New Market', 'Point of Rocks', 'Urbana'], zips: ['21701'] },
  { region: 'washington-county-md', towns: ['Hagerstown', 'Boonsboro', 'Sharpsburg', 'Williamsport'], zips: [] },
  { region: 'berkeley-county-wv', towns: ['Martinsburg', 'Inwood', 'Hedgesville', 'Bunker Hill', 'Falling Waters', 'Spring Mills'], zips: ['25401', '25413'] },
  { region: 'jefferson-county-wv', towns: ['Charles Town', 'Ranson', 'Harpers Ferry', 'Shepherdstown', 'Kearneysville'], zips: ['25425', '25430'] },
  { region: 'morgan-county-wv', towns: ['Berkeley Springs'], zips: [] },
  { region: 'franklin-county-pa', towns: ['Chambersburg', 'Fayetteville', 'Fort Loudon', 'Greencastle', 'Mercersburg', 'Waynesboro'], zips: ['17201', '17225'] },
] as const;

/**
 * Public-checker lookup: everything lookupCounty knows plus the other served
 * counties. Returns a region slug, or 'unknown' (never a "no").
 */
export function lookupServedCounty(input: { zip?: string; town?: string }): string {
  return search([...COUNTIES, ...EXTRA_COUNTIES], input);
}

/**
 * Active catalog towns that span several counties, so no single county is
 * highlighted. The checker still answers "Yes" and links the town's own page.
 * Region is the catalog slug so `search` matches "Mount Airy" and "Mount Airy, MD".
 */
const MULTI_COUNTY_TOWNS = [
  { region: 'mount-airy-md', towns: ['Mount Airy'], zips: [] },
  { region: 'woodbine-md', towns: ['Woodbine'], zips: [] },
] as const;

const MULTI_COUNTY_LABELS: Record<string, { label: string; state: string }> = {
  'mount-airy-md': { label: 'Mount Airy', state: 'MD' },
  'woodbine-md': { label: 'Woodbine', state: 'MD' },
};

/** Town-page match for served towns with no single county, else null. */
export function lookupMultiCountyTown(input: { town?: string }): { pageSlug: string; label: string; state: string } | null {
  const slug = search(MULTI_COUNTY_TOWNS, { town: input.town });
  const meta = MULTI_COUNTY_LABELS[slug];
  return meta ? { pageSlug: slug, ...meta } : null;
}
