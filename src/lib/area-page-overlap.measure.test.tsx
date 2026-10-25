/**
 * Service-area pages must not share doorway-level 8-word shingles.
 * This renders the template (the same words `next build` puts in `<main>`,
 * minus the document shell). The build script confirms the HTML numbers.
 */
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { writeFileSync } from 'node:fs';

vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/image', () => ({
  default: () => null,
}));

vi.mock('lucide-react', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  const mocked: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(actual)) {
    mocked[key] =
      typeof val === 'object' || typeof val === 'function'
        ? () => <svg />
        : val;
  }
  return mocked;
});

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackEstimateStep: vi.fn(),
  trackLead: vi.fn(),
}));

const { default: CityPageTemplate } = await import('@/components/services/CityPageTemplate');
const { ALL_SERVICE_AREAS, CITY_DATA } = await import('@/lib/constants');

function shingles(text: string, n = 8): Set<string> {
  const words = text.toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? [];
  const out = new Set<string>();
  for (let i = 0; i <= words.length - n; i++) out.add(words.slice(i, i + n).join(' '));
  return out;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  let inter = 0;
  for (const item of a) if (b.has(item)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function pageText(slug: string): string {
  const area = ALL_SERVICE_AREAS.find((row) => row.slug === slug);
  const data = CITY_DATA[slug];
  if (!area || !data) throw new Error(slug);
  const { container } = render(<CityPageTemplate city={area} data={data} />);
  return container.innerHTML
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

describe('service-area page differentiation', () => {
  const pages = ALL_SERVICE_AREAS.filter((area) => CITY_DATA[area.slug]).map((area) => ({
    slug: area.slug,
    parent: area.parent,
    sh: shingles(pageText(area.slug)),
  }));

  const pairs = pages.flatMap((left, index) =>
    pages.slice(index + 1).map((right) => ({
      j: jaccard(left.sh, right.sh),
      a: left.slug,
      b: right.slug,
      parentLink: left.parent === right.slug || right.parent === left.slug,
    })),
  );

  it('keeps every service-area pair at or below 0.5', () => {
    const ranked = [...pairs].sort((a, b) => b.j - a.j);
    const over = ranked.filter((pair) => pair.j > 0.5);
    const townCounty = [...pairs].filter((pair) => pair.parentLink).sort((a, b) => b.j - a.j);
    if (process.env.MEASURE_OUT) {
      writeFileSync(
        process.env.MEASURE_OUT,
        JSON.stringify(
          {
            pairs: pairs.length,
            overHalf: over.length,
            max: ranked[0],
            top20: ranked.slice(0, 20),
            townCountyTop10: townCounty.slice(0, 10),
          },
          null,
          2,
        ),
      );
    }
    expect(over, JSON.stringify(ranked.slice(0, 8))).toEqual([]);
  });

  it('keeps a town and its own county below 0.4', () => {
    const over = pairs.filter((pair) => pair.parentLink && pair.j >= 0.4).sort((a, b) => b.j - a.j);
    expect(over.slice(0, 10)).toEqual([]);
  });
});
