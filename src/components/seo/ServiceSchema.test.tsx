import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import ServiceSchema from './ServiceSchema';
import { BUSINESS } from '@/lib/constants';

function renderSchema() {
  const { container } = render(
    <ServiceSchema
      serviceType="Roofing"
      serviceTitle="Roofing"
      serviceSlug="roofing"
      description="Roof replacement and repair."
      areaServed={['Martinsburg, WV']}
    />
  );
  const script = container.querySelector('script[type="application/ld+json"]');
  expect(script).not.toBeNull();
  return JSON.parse(script!.textContent ?? '{}');
}

describe('ServiceSchema', () => {
  it('points provider at the sitewide business entity by @id', () => {
    const schema = renderSchema();
    // Must equal the GeneralContractor @id declared in src/app/layout.tsx.
    expect(schema.provider['@id']).toBe(`${BUSINESS.url}/#business`);
    expect(schema.provider['@type']).toBe('GeneralContractor');
    expect(schema.provider.telephone).toBe(BUSINESS.phoneRaw);
  });

  it('does not redeclare the business address', () => {
    const schema = renderSchema();
    expect(schema.provider).not.toHaveProperty('address');
    expect(JSON.stringify(schema)).not.toContain('PostalAddress');
  });

  it('matches the @id the layout uses', async () => {
    const { readFileSync } = await import('node:fs');
    const layout = readFileSync('src/app/layout.tsx', 'utf8');
    expect(layout).toContain("'@id': `${BUSINESS.url}/#business`");
  });

  it('gives every inline GeneralContractor provider in src the same business @id', async () => {
    // Several pages build their Service JSON-LD inline instead of through
    // this component. Each provider there is this business, so each must
    // point at the one entity, not declare a second anonymous contractor.
    const { readFileSync, readdirSync } = await import('node:fs');
    const { join } = await import('node:path');
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) files.push(full);
      }
    };
    walk('src');

    const blocks: { file: string; block: string }[] = [];
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/provider:\s*\{[\s\S]*?\n\s*\}/g)) {
        blocks.push({ file, block: match[0] });
      }
    }
    const contractors = blocks.filter(({ block }) => block.includes("'GeneralContractor'"));
    // design-consultation, storm-damage, paving, full-property-perimeter,
    // the two paving templates, the service+city route, and this component.
    expect(contractors.length).toBeGreaterThanOrEqual(8);
    const anonymous = contractors
      .filter(({ block }) => !block.includes("'@id': `${BUSINESS.url}/#business`"))
      .map(({ file }) => file);
    expect(anonymous).toEqual([]);
  });
});

