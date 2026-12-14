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
});
