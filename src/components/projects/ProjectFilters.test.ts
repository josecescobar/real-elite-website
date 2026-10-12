import { describe, expect, it } from 'vitest';
import { selectedProjectFacet } from './ProjectFilters';

const services = ['roofing', 'kitchens'];
const cities = ['martinsburg-wv', 'leesburg-va'];

describe('selectedProjectFacet', () => {
  it('prefers a known service over a city', () => {
    expect(selectedProjectFacet('roofing', 'leesburg-va', services, cities)).toEqual({
      service: 'roofing',
      city: null,
    });
  });

  it('uses a known city when no service is selected', () => {
    expect(selectedProjectFacet(null, 'martinsburg-wv', services, cities)).toEqual({
      service: null,
      city: 'martinsburg-wv',
    });
  });

  it('shows every project for an unknown query', () => {
    expect(selectedProjectFacet('electrical', 'nowhere', services, cities)).toEqual({
      service: null,
      city: null,
    });
  });
});
