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
    const main = page.slice(page.indexOf('<main'), page.indexOf('</main>'));
    expect(main).not.toMatch(/licensed|license #|handyman|exterior repairs/i);
  });

  it('links each town back to the county hub', () => {
    for (const town of towns) {
      expect(readFileSync(`.next/server/app/service-areas/${town}.html`, 'utf8'))
        .toContain(`href="${hub}"`);
    }
  });

  it('adds exactly the county hub to the 590 URL sitemap', () => {
    const sitemap = readFileSync('public/sitemap-0.xml', 'utf8');
    expect([...sitemap.matchAll(/<loc>/g)]).toHaveLength(591);
    expect(sitemap).toContain(`https://www.realelitecontracting.com${hub}</loc>`);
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
