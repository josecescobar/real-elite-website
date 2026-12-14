/** Lead reporting regions, not parcel/permit boundaries. No network or personal data output.
 * Town relationships: constants.ts SERVICE_AREA_CATALOG; Fauquier towns: its
 * catalog comment and existing Fauquier permit content. ZIPs: constants.ts
 * county/town descriptions and service-city-content.ts (Leesburg, Warrenton,
 * Clarksville, Potomac). This is a conservative lookup, not a national ZIP DB.
 * Unknown locations remain unknown; a ZIP match takes precedence over town.
 */
export const COUNTIES = [
  { region: 'loudoun-county-va', towns: ['Leesburg', 'Ashburn', 'Middleburg', 'Brambleton', 'Purcellville', 'Round Hill', 'Lovettsville', 'Waterford', 'Hamilton', 'Aldie', 'Lansdowne', 'South Riding', 'Sterling', 'Broad Run', 'Bluemont'], zips: ['20175'] },
  { region: 'fairfax-county-va', towns: ['McLean', 'Vienna', 'Great Falls', 'Reston', 'Burke', 'Fairfax Station', 'Clifton', 'Oakton', 'Dunn Loring', 'Fort Hunt', 'Springfield', 'Herndon', 'Chantilly', 'Centreville', 'Annandale'], zips: ['22066', '22101', '22102', '22180', '22181', '22182', '22124', '22027', '22039', '20124', '22308', '20190', '20191', '20194', '22015', '20170', '20171'] },
  { region: 'prince-william-county-va', towns: ['Haymarket', 'Gainesville', 'Bristow', 'Nokesville', 'Lake Ridge', 'Woodbridge', 'Catharpin'], zips: ['20169', '20155', '20136', '20181', '20112', '20143'] },
  { region: 'montgomery-county-md', towns: ['Garrett Park', 'Bethesda', 'Potomac', 'Cabin John', 'Chevy Chase', 'Brookeville', 'Kensington', 'Dickerson', 'Laytonsville', 'Barnesville', 'Olney', 'Ashton', 'North Potomac', 'Rockville', 'Derwood', 'Colesville', 'Takoma Park', 'Silver Spring', 'Aspen Hill'], zips: ['20854', '20816', '20817', '20814'] },
  { region: 'howard-county-md', towns: ['West Friendship', 'Glenwood', 'Clarksville', 'Marriottsville', 'Ellicott City', 'Columbia'], zips: ['21029'] },
  { region: 'arlington-county-va', towns: ['Arlington'], zips: ['22201', '22207', '22205', '22213'] },
  { region: 'fauquier-county-va', towns: ['Warrenton', 'Marshall', 'The Plains', 'Upperville'], zips: ['20186', '20187'] },
] as const;

export type CountyRow = { region: string; towns: readonly string[]; zips: readonly string[] };

function normalizeTown(value: string): string {
  return value.trim().toLowerCase().replace(/[,\s-]+/g, ' ');
}

export function search(rows: readonly CountyRow[], input: { zip?: string; town?: string }): string {
  const zip = input.zip?.trim();
  if (zip && /^\d{5}(?:-\d{4})?$/.test(zip)) {
    const match = rows.find((c) => c.zips.includes(zip.slice(0, 5)));
    if (match) return match.region;
  }
  const town = normalizeTown(input.town ?? '');
  const matches = new Set(
    rows
      .filter((c) => {
        const state = c.region.slice(-2);
        return c.towns.some((name) =>
          [name, `${name} ${state}`].some((alias) => normalizeTown(alias) === town)
        ) || normalizeTown(c.region) === town;
      })
      .map((c) => c.region)
  );
  return matches.size === 1 ? [...matches][0] : 'unknown';
}

export function lookupCounty(input: { zip?: string; town?: string }): string {
  return search(COUNTIES, input);
}
