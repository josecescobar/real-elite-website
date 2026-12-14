import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { BUSINESS } from '../src/lib/constants';

/**
 * Every Service provider in the built JSON-LD that is a GeneralContractor
 * must carry the sitewide business @id (declared in src/app/layout.tsx).
 *
 * `/design-consultation` and `/storm-damage` once emitted an anonymous
 * GeneralContractor provider, which reads to a parser as a second business
 * (FABLE-REVIEW 2026-12-13, should-fix 4). Reads `.next/`, so it fails on a
 * missing build instead of passing empty.
 */

const APP = '.next/server/app';
const BUSINESS_ID = `${BUSINESS.url}/#business`;

function builtPages(): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) out.push(full);
    }
  };
  walk(APP);
  return out;
}

function jsonLdBlocks(html: string): unknown[] {
  const blocks: unknown[] = [];
  for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    blocks.push(JSON.parse(match[1]));
  }
  return blocks;
}

/** Every `provider` value anywhere in a JSON-LD tree. */
function providers(node: unknown, out: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (Array.isArray(node)) {
    for (const item of node) providers(item, out);
  } else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (key === 'provider' && value && typeof value === 'object' && !Array.isArray(value)) {
        out.push(value as Record<string, unknown>);
      }
      providers(value, out);
    }
  }
  return out;
}

describe('built Service provider schema', () => {
  const hasBuild = fs.existsSync(APP);

  it('has build output to read', () => {
    expect(hasBuild, `${APP} is missing — run \`npm run build\` first.`).toBe(true);
  });

  if (!hasBuild) return;

  const pages = builtPages().map((file) => ({
    route: file.slice(APP.length).replace(/\.html$/, ''),
    providers: jsonLdBlocks(fs.readFileSync(file, 'utf8')).flatMap((block) => providers(block)),
  }));

  it('covers the pages that build their provider inline', () => {
    for (const route of ['/design-consultation', '/storm-damage', '/paving', '/full-property-perimeter']) {
      const page = pages.find((p) => p.route === route);
      expect(page, route).toBeDefined();
      expect(page!.providers.length, route).toBeGreaterThan(0);
    }
  });

  it('points every GeneralContractor provider at the one business @id', () => {
    const anonymous = pages
      .filter((page) =>
        page.providers.some((p) => p['@type'] === 'GeneralContractor' && p['@id'] !== BUSINESS_ID)
      )
      .map((page) => page.route)
      .sort();
    expect(anonymous).toEqual([]);
  });
});
