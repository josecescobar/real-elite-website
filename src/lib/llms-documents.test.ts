import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getAllPosts } from './blog';
import { PERMIT_GUIDES } from './permit-guides';
import { SERVICES, servicePillarHref } from './constants';
import { buildLlmsFullTxt, buildLlmsTxt } from './llms-documents';

describe('llms documents', () => {
  const llms = buildLlmsTxt();
  const full = buildLlmsFullTxt();

  it('lists every permit-guide slug and every blog slug', () => {
    expect(PERMIT_GUIDES.length).toBeGreaterThan(0);
    expect(getAllPosts().length).toBeGreaterThan(0);
    for (const doc of [llms, full]) {
      for (const guide of PERMIT_GUIDES) {
        expect(doc, guide.slug).toContain(`/permit-guides/${guide.slug}`);
      }
      for (const post of getAllPosts()) {
        expect(doc, post.slug).toContain(`/blog/${post.slug}`);
      }
    }
  });

  it('lists core service pages', () => {
    for (const service of SERVICES) {
      expect(llms, service.slug).toContain(servicePillarHref(service.slug));
    }
  });

  it('keeps the published license and family-run facts', () => {
    const flat = llms.replace(/\s+/g, ' ');
    expect(flat).toContain('WV Contractor License WV062432');
    expect(flat).toContain('Virginia Class A Contractor 2705198604');
    expect(flat).toContain('Pennsylvania Home Improvement Contractor PA225060');
    expect(flat).toContain(
      'Family-run by brothers Jose and Miguel. Miguel is a U.S. military veteran and Purple Heart recipient.',
    );
    expect(flat).toContain('Phone: (681) 534-5515');
  });

  it('builds llms-full.txt with the key sections', () => {
    for (const heading of [
      '## Services',
      '## Areas',
      '## Permit guides',
      '## Blog guides',
      '## Process',
      '## Free site visits',
      '## Contact',
    ]) {
      expect(full).toContain(heading);
    }
    expect(full).toContain('/process');
    expect(full).toContain('Free written estimates');
    expect(full).toContain('/contact');
  });

  it('matches the files written for the static routes', () => {
    expect(fs.readFileSync('public/llms.txt', 'utf8')).toBe(llms);
    expect(fs.readFileSync('public/llms-full.txt', 'utf8')).toBe(full);
  });
});
