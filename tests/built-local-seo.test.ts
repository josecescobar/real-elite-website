import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const origin = 'https://www.realelitecontracting.com';
const businessId = `${origin}/#business`;
const sitemap = readFileSync('public/sitemap-0.xml', 'utf8');
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
const combos = routes.filter((route) => /^\/services\/[^/]+\/[^/]+$/.test(route));
const areas = routes.filter((route) => /^\/service-areas\/[^/]+$/.test(route));
const htmlFor = (route: string) =>
  readFileSync(`.next/server/app${route === '/' ? '/index' : route}.html`, 'utf8');

function schemas(html: string) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(([, json]) => JSON.parse(json));
}

function links(route: string) {
  return new Set([...htmlFor(route).matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(([, href]) => href));
}

describe('local search in the production build', () => {
  it('links each area and service-town page from its hubs', () => {
    const directory = links('/service-areas');
    expect(areas.length).toBeGreaterThanOrEqual(116);
    const byArea = new Map(areas.map((area) => [area, links(area)]));
    for (const area of areas) expect(directory.has(area), area).toBe(true);
    const byService = new Map<string, Set<string>>();
    for (const route of combos) {
      const [, , service, area] = route.split('/');
      const hub = `/services/${service}`;
      if (!byService.has(hub)) byService.set(hub, links(hub));
      expect(byService.get(hub)?.has(route), `${hub} → ${route}`).toBe(true);
      expect(byArea.get(`/service-areas/${area}`)?.has(route), `${area} → ${route}`).toBe(true);
    }
  });

  it('includes all four self-canonical guides and points each to its contractor', () => {
    for (const town of ['ashburn-va', 'leesburg-va']) {
      for (const service of ['kitchens', 'basements']) {
        const route = `/service-areas/${town}/${service}`;
        expect(routes).toContain(route);
        const html = htmlFor(route);
        expect(html).toContain(`rel="canonical" href="${origin}${route}"`);
        expect(html.split('</section>')[0]).toContain(`href="/services/${service}/${town}"`);
      }
    }
  });

  it('marks up only the questions and answers in the service-town accordions', () => {
    expect(combos.length).toBeGreaterThanOrEqual(349);
    for (const route of combos) {
      const html = htmlFor(route);
      const nodes = schemas(html);
      const faq = nodes.filter((node) => node['@type'] === 'FAQPage');
      expect(faq, route).toHaveLength(1);
      expect(nodes.find((node) => node['@type'] === 'Service')?.provider, route)
        .toEqual({ '@id': businessId });
      const answers = [...html.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/g)]
        .map(([, content]) => content.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'")
          .replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
      expect(faq[0].mainEntity.length, route).toBeGreaterThan(0);
      for (const question of faq[0].mainEntity) {
        expect(answers.some((text) =>
          text.includes(question.name) && text.includes(question.acceptedAnswer.text)
        ), `${route} · ${question.name}`).toBe(true);
      }
    }
  }, 30_000);

  it('parses sitemap JSON-LD, with a single main business and named breadcrumbs', () => {
    for (const route of routes) {
      const html = htmlFor(route);
      expect(html.includes('(240-777-0311'), route).toBe(false);
      const nodes = schemas(html);
      const businesses = nodes.filter((node) => node['@id'] === businessId);
      expect(businesses, route).toHaveLength(1);
      expect(businesses[0].address.addressRegion).toBe('West Virginia');
      for (const node of nodes.filter((node) => node['@type'] === 'BreadcrumbList')) {
        for (const item of node.itemListElement) expect(item.name?.trim(), route).toBeTruthy();
      }
    }
  }, 30_000);
});
