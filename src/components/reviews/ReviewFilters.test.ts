import { describe, expect, it } from 'vitest';
import { selectedReviewService } from './ReviewFilters';

describe('selectedReviewService', () => {
  const services = ['roofing', 'kitchens'];

  it('keeps a service that has reviews', () => {
    expect(selectedReviewService('roofing', services)).toBe('roofing');
  });

  it('ignores an unknown service so the page shows every review', () => {
    expect(selectedReviewService('electrical', services)).toBeNull();
    expect(selectedReviewService(null, services)).toBeNull();
  });
});
