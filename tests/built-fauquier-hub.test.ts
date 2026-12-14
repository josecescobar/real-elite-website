import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const towns = ['warrenton-va', 'marshall-va', 'the-plains-va', 'upperville-va'];
const hub = '/service-areas/fauquier-county-va';
const html = () => readFileSync(`.next/server/app${hub}.html`, 'utf8');

describe('Fauquier county hub', () => {
  it('renders the four town links, permit guide and self canonical', () => {
    const page = html();
    for (const town of towns) expect(page).toContain(`href="/service-areas/${town}"`);
    expect(page).toContain('href="/permit-guides/fauquier-county-va"');
    expect(page).toContain(`rel="canonical" href="https://www.realelitecontracting.com${hub}"`);
    // Include header, mobile menu and footer; exclude executable scripts and JSON-LD.
    const visible = page.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ');
    expect(visible).not.toMatch(/licensed|license #|handyman|exterior repairs|general repairs/i);
    expect(page).not.toContain('href="/services/handyman"');
  });

  it('preserves the existing navigation on an established town page', () => {
    const town = readFileSync('.next/server/app/service-areas/warrenton-va.html', 'utf8');
    expect(town).toContain('href="/services/handyman"');
  });

  it('links each town back to the county hub', () => {
    for (const town of towns) {
      expect(readFileSync(`.next/server/app/service-areas/${town}.html`, 'utf8'))
        .toContain(`href="${hub}"`);
    }
  });

  it('lists the county hub exactly once in the sitemap', () => {
    // The total page count changes as other pages ship, so check the hub
    // itself and that the sitemap has no duplicate URLs.
    const sitemap = readFileSync('public/sitemap-0.xml', 'utf8');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const hubUrl = `https://www.realelitecontracting.com${hub}`;
    expect(locs.filter((loc) => loc === hubUrl)).toHaveLength(1);
    expect(new Set(locs).size).toBe(locs.length);
  });

  it('keeps every authored hub sentence distinct from other area descriptions', () => {
    const content = readFileSync('src/lib/constants.ts', 'utf8');
    const block = content.slice(content.indexOf("  'fauquier-county-va': {"), content.indexOf("  'prince-william-county-va': {"));
    const description = block.match(/description:\s*'([^']+)'/)![1];
    const other = content.replace(block, '');
    for (const sentence of description.match(/[^.!?]+[.!?]/g) ?? []) {
      expect(other).not.toContain(sentence.trim());
    }
    expect(readdirSync('.next/server/app/service-areas')).toContain('fauquier-county-va.html');
  });
});
