/**
 * Town vs its own county, same service. Goal: Jaccard below 0.4.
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
      typeof val === 'object' || typeof val === 'function' ? () => <svg /> : val;
  }
  return mocked;
});
vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackEstimateStep: vi.fn(),
  trackLead: vi.fn(),
}));

const { default: ServiceCityPage } = await import('@/app/services/[service]/[city]/page');
const { ALL_SERVICE_AREAS } = await import('@/lib/constants');
const { CONTENT, splitComboKey } = await import('@/lib/service-city-content');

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

async function textFor(service: string, city: string): Promise<string> {
  const element = await ServiceCityPage({
    params: Promise.resolve({ service, city }),
  });
  const { container } = render(element);
  return container.innerHTML
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
}

describe('town vs own county service pages', () => {
  it('stays below 0.4', async () => {
    const keys = Object.keys(CONTENT);
    const pairs: { j: number; a: string; b: string }[] = [];
    const cache = new Map<string, Set<string>>();
    async function load(service: string, city: string) {
      const id = `${service}/${city}`;
      if (!cache.has(id)) cache.set(id, shingles(await textFor(service, city)));
      return cache.get(id)!;
    }
    for (const key of keys) {
      const { service, city } = splitComboKey(key as `${string}-${string}`);
      const area = ALL_SERVICE_AREAS.find((row) => row.slug === city);
      if (!area?.parent) continue;
      const parentKey = `${service}-${area.parent}`;
      if (!(parentKey in CONTENT)) continue;
      const left = await load(service, city);
      const right = await load(service, area.parent);
      pairs.push({ j: jaccard(left, right), a: `${service}/${city}`, b: `${service}/${area.parent}` });
    }
    pairs.sort((a, b) => b.j - a.j);
    const over = pairs.filter((pair) => pair.j >= 0.4);
    if (process.env.MEASURE_OUT) {
      writeFileSync(
        process.env.MEASURE_OUT,
        JSON.stringify(
          {
            pairs: pairs.length,
            atOrOverPointFour: over.length,
            top20: pairs.slice(0, 20),
          },
          null,
          2,
        ),
      );
    }
    expect(over.slice(0, 12), JSON.stringify(pairs.slice(0, 12))).toEqual([]);
  }, 180_000);
});
