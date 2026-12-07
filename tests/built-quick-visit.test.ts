import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = '.next/server/app';
const manifest = JSON.parse(fs.readFileSync('.next/prerender-manifest.json', 'utf8'));
const routes = Object.keys(manifest.routes).filter((route) =>
  /^\/services\/[^/]+\/[^/]+$/.test(route) || /^\/service-areas\/[^/]+(?:\/[^/]+)?$/.test(route)
);

describe('built quick visit coverage', () => {
  it('has a nonempty service+city and town/county corpus', () => {
    expect(routes.length).toBeGreaterThanOrEqual(450);
  });

  it('renders exactly one four-field quick form with unchecked optional consent on every target page', () => {
    for (const route of routes) {
      const html = fs.readFileSync(path.join(root, `${route}.html`), 'utf8');
      const forms = [...html.matchAll(/<form\b[^>]*>([\s\S]*?)<\/form>/g)]
        .filter(([form]) => form.includes('Request a free visit'));
      expect(forms.length, route).toBe(1);
      const form = forms[0][0];
      for (const name of ['fullName', 'phone', 'zip', 'service']) {
        expect(form, `${route}: ${name}`).toContain(`name="${name}"`);
      }
      expect(form, route).not.toContain('type="email"');
      const checkbox = form.match(/<input[^>]*type="checkbox"[^>]*>/)?.[0];
      expect(checkbox, route).toBeDefined();
      expect(checkbox, route).not.toMatch(/\schecked(?:[\s=>])/);
      expect(checkbox, route).not.toMatch(/\srequired(?:[\s=>])/);
      if (route.startsWith('/services/') || route.split('/').length === 4) {
        expect(form, route).toMatch(/<option[^>]*selected=""/);
        expect(form, route).not.toContain('<option value="" selected="">');
      }
    }
  });
});
