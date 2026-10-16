import { describe, expect, it } from 'vitest';
import { generalContractorAreaServed } from './area-served';
import { ALL_SERVICE_AREAS, GENERAL_CONTRACTOR_AREA_SERVED, STAGED_SERVICE_AREAS, getServiceArea } from './constants';

describe('generalContractorAreaServed', () => {
  const served = generalContractorAreaServed();

  it('keeps the original 19 places first', () => {
    expect(served.length).toBeGreaterThan(GENERAL_CONTRACTOR_AREA_SERVED.length);
    GENERAL_CONTRACTOR_AREA_SERVED.forEach((label, index) => {
      const [city, state] = label.split(', ');
      expect(served[index]?.name, label).toBe(city);
      expect(served[index]?.containedInPlace.name, label).toBe(state);
    });
  });

  it('covers every county that has a published area page', () => {
    const counties = ALL_SERVICE_AREAS.filter((area) => area.kind === 'county');
    expect(counties.map((area) => area.slug).sort()).toEqual([
      'fairfax-county-va',
      'loudoun-county-va',
      'prince-william-county-va',
    ]);
    for (const county of counties) {
      expect(
        served.some(
          (node) =>
            node['@type'] === 'AdministrativeArea' &&
            node.name === county.city &&
            node.containedInPlace.name === county.state,
        ),
        county.slug,
      ).toBe(true);
    }
  });

  it('covers every published area page', () => {
    for (const area of ALL_SERVICE_AREAS) {
      expect(
        served.some((node) => node.name === area.city && node.containedInPlace.name === area.state),
        area.slug,
      ).toBe(true);
    }
  });

  it('names the counties published pages serve that have no county row', () => {
    const names = new Set(served.map((node) => `${node.name}, ${node.containedInPlace.name}`));
    for (const county of [
      'Howard County, MD',
      'Montgomery County, MD',
      'Frederick County, MD',
      'Arlington County, VA',
      'Fauquier County, VA',
      'Franklin County, PA',
      'Berkeley County, WV',
      'Jefferson County, WV',
      'Morgan County, WV',
    ]) {
      expect(names.has(county), county).toBe(true);
    }
  });

  it('leaves staged areas unpublished', () => {
    expect(STAGED_SERVICE_AREAS.length).toBeGreaterThan(0);
    for (const staged of STAGED_SERVICE_AREAS) {
      expect(
        served.some((node) => node.name === staged.city && node.containedInPlace.name === staged.state),
        staged.slug,
      ).toBe(false);
    }
  });

  it('puts the page area first on a city page and a county page', () => {
    const columbia = getServiceArea('columbia-md');
    const loudoun = getServiceArea('loudoun-county-va');
    expect(columbia).not.toBeNull();
    expect(loudoun).not.toBeNull();

    const cityPage = generalContractorAreaServed(columbia);
    expect(cityPage[0]).toMatchObject({ name: 'Columbia', containedInPlace: { name: 'MD' } });
    expect(cityPage.slice(1)).toEqual(served.filter((node) => node.name !== 'Columbia' || node.containedInPlace.name !== 'MD'));

    const countyPage = generalContractorAreaServed(loudoun);
    expect(countyPage[0]).toMatchObject({
      '@type': 'AdministrativeArea',
      name: 'Loudoun County',
      containedInPlace: { name: 'VA' },
    });
    expect(countyPage.slice(1).some((node) => node.name === 'Loudoun County')).toBe(false);
  });
});
