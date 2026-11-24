import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DECK_MATERIALS } from '@/lib/deck-estimate';

describe('deck planner copy', () => {
  it('lists materials without a price or a comparative claim', () => {
    const text = DECK_MATERIALS.map((material) => `${material.label} ${material.blurb}`).join('\n');
    expect(DECK_MATERIALS.map((material) => material.slug)).toEqual([
      'pressure-treated',
      'composite',
      'premium',
      'other',
    ]);
    expect(text).not.toMatch(/\$|most popular|25-year|best |longest life|warranty/i);
  });

  it('does not send a lead or publish a dollar amount from the deck tool', () => {
    const tool = readFileSync(
      join(process.cwd(), 'src/components/deck-quote/DeckQuoteTool.tsx'),
      'utf8',
    );
    const lib = readFileSync(join(process.cwd(), 'src/lib/deck-estimate.ts'), 'utf8');
    expect(tool).not.toMatch(/fetch\s*\(|\/api\/estimate|pricePerSqFt|formatUsd/);
    expect(lib).not.toMatch(/pricePerSqFt|\$\d/);
  });
});
