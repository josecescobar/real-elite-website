import { describe, it, expect } from 'vitest';
import { lookupCounty } from './county-lookup';

describe('county lookup', () => {
  it.each([
    ['20175', 'loudoun-county-va'], ['22066', 'fairfax-county-va'],
    ['22207', 'arlington-county-va'], ['21029', 'howard-county-md'],
    ['20854', 'montgomery-county-md'], ['20186', 'fauquier-county-va'],
    ['20155', 'prince-william-county-va'], ['00000', 'unknown'],
  ])('%s → %s', (zip, county) => expect(lookupCounty({ zip })).toBe(county));
  it.each([
    ['Leesburg, VA', 'loudoun-county-va'], ['great-falls-va', 'fairfax-county-va'],
    ['Arlington', 'arlington-county-va'], ['Clarksville, MD', 'howard-county-md'],
    ['Potomac, MD', 'montgomery-county-md'], ['Warrenton', 'fauquier-county-va'],
    ['Gainesville', 'prince-william-county-va'], ['Potomac, WV', 'unknown'],
    ['Fairfax, VA', 'unknown'], ['Unmapped town', 'unknown'],
  ])('%s → %s', (town, county) => expect(lookupCounty({ town })).toBe(county));
  it('supports ZIP+4, whitespace, precedence and town fallback', () => {
    expect(lookupCounty({ zip: ' 20854-1234 ', town: 'Leesburg' })).toBe('montgomery-county-md');
    expect(lookupCounty({ zip: '00000', town: '  POTOMAC, MD ' })).toBe('montgomery-county-md');
    expect(lookupCounty({ zip: '20854oops' })).toBe('unknown');
    expect(lookupCounty({})).toBe('unknown');
  });
});
