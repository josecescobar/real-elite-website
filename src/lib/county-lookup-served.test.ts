import { describe, it, expect } from 'vitest';
import { lookupCounty } from './county-lookup';
import { lookupServedCounty } from './county-lookup-served';

describe('lookupServedCounty (public checker)', () => {
  it.each([
    ['20175', 'loudoun-county-va'], ['22611', 'clarke-county-va'], ['25401', 'berkeley-county-wv'],
    ['25425', 'jefferson-county-wv'], ['21701', 'frederick-county-md'], ['17201', 'franklin-county-pa'],
    ['20895', 'montgomery-county-md'], ['22192', 'prince-william-county-va'],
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
