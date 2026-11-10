import { describe, expect, it } from 'vitest';
import {
  DECK_MATERIALS,
  estimateDeckRange,
  getDeckMaterial,
} from '@/lib/deck-estimate';

describe('estimateDeckRange', () => {
  const composite = getDeckMaterial('composite');
  const other = getDeckMaterial('other');

  it('prices a composite deck from area and elevation, as a range', () => {
    expect(composite?.pricePerSqFt).toBe(55);
    const range = estimateDeckRange(12 * 16, 1, composite!);
    expect(range).toEqual({ low: 9000, high: 12000 });
    expect(range!.low).toBeLessThan(range!.high);
  });

  it('raises the range for an elevated deck and holds a minimum job', () => {
    const ground = estimateDeckRange(10 * 10, 1, composite!);
    const elevated = estimateDeckRange(10 * 10, 1.5, composite!);
    expect(elevated!.low).toBeGreaterThan(ground!.low);
    const tiny = estimateDeckRange(4 * 4, 1, getDeckMaterial('pressure-treated')!);
    expect(tiny!.low).toBeGreaterThanOrEqual(3500);
  });

  it('does not invent a price when the material is priced in person', () => {
    expect(other?.pricePerSqFt).toBeNull();
    expect(estimateDeckRange(200, 1.25, other!)).toBeNull();
  });

  it('keeps a material for each slug the tool offers', () => {
    expect(DECK_MATERIALS.map((material) => material.slug)).toEqual([
      'pressure-treated',
      'composite',
      'premium',
      'other',
    ]);
  });
});
