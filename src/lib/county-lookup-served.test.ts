import { describe, it, expect } from 'vitest';
import { lookupCounty } from './county-lookup';
import { lookupMultiCountyTown, lookupServedCounty } from './county-lookup-served';

describe('lookupServedCounty (public checker)', () => {
  it.each([
    ['20175', 'loudoun-county-va'], ['22611', 'clarke-county-va'], ['25401', 'berkeley-county-wv'],
    ['25425', 'jefferson-county-wv'], ['21701', 'frederick-county-md'], ['17201', 'franklin-county-pa'],
    ['20895', 'montgomery-county-md'], ['22192', 'prince-william-county-va'],
    ['20777', 'howard-county-md'], ['21104', 'howard-county-md'],
  ])('ZIP %s -> %s', (zip, region) => expect(lookupServedCounty({ zip })).toBe(region));
  it.each([
    ['Martinsburg', 'berkeley-county-wv'], ['Berkeley Springs, WV', 'morgan-county-wv'],
    ['Hagerstown', 'washington-county-md'], ['Winchester', 'frederick-county-va'],
    ['Chambersburg', 'franklin-county-pa'], ['Fairfax', 'fairfax-county-va'],
    ['Leesburg', 'loudoun-county-va'], ['Boonsboro', 'washington-county-md'],
    ['Middletown, MD', 'frederick-county-md'],
  ])('town %s -> %s', (town, region) => expect(lookupServedCounty({ town })).toBe(region));
  it('returns unknown (never a no) for unmapped input', () => {
    expect(lookupServedCounty({ zip: '90210' })).toBe('unknown');
    expect(lookupServedCounty({ town: 'Nowhereville' })).toBe('unknown');
    expect(lookupServedCounty({})).toBe('unknown');
  });
  it('leaves lookupCounty (lead/analytics regions) unchanged', () => {
    expect(lookupCounty({ zip: '25401' })).toBe('unknown');
    expect(lookupCounty({ town: 'Fairfax, VA' })).toBe('unknown');
  });
});

describe('conflicting and multi-county data', () => {
  it('ZIP 20137 is unknown (repo ties it to Loudoun via Broad Run, PW row removed)', () => {
    expect(lookupServedCounty({ zip: '20137' })).toBe('unknown');
    expect(lookupServedCounty({ town: 'Broad Run, VA' })).toBe('loudoun-county-va');
  });
  it.each(['Mount Airy', 'Mount Airy, MD', 'Woodbine', 'woodbine md'])('%s has no single county but its own page', (town) => {
    expect(lookupServedCounty({ town })).toBe('unknown');
    const m = lookupMultiCountyTown({ town });
    expect(m?.pageSlug).toMatch(/^(mount-airy|woodbine)-md$/);
  });
  it('does not match other towns', () => {
    expect(lookupMultiCountyTown({ town: 'Nowhereville' })).toBeNull();
    expect(lookupMultiCountyTown({})).toBeNull();
  });
});
