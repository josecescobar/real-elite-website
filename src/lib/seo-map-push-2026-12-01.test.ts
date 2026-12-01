import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { CITY_DATA, ALL_SERVICE_AREAS } from '@/lib/constants';
import { CONTENT } from '@/lib/service-city-content';

/**
 * Map push, 2026-12-01. Guards the pages retitled or deepened from Search
 * Console and local-pack research so a later round cannot quietly undo them.
 */

const RETITLED_COMBOS = [
  'bathrooms-martinsburg-wv',
  'kitchens-martinsburg-wv',
  'bathrooms-leesburg-va',
  'bathrooms-loudoun-county-va',
] as const;

const FAQ_COMBOS = [
  ...RETITLED_COMBOS,
  'roofing-martinsburg-wv',
  'roofing-charles-town-wv',
  'decks-martinsburg-wv',
  'decks-leesburg-va',
  'decks-ashburn-va',
  'bathrooms-charles-town-wv',
] as const;

const TOWNS = ['charles-town-wv', 'leesburg-va', 'inwood-wv', 'frederick-md', 'hagerstown-md', 'winchester-va'] as const;

const BANNED = [
  /estimate fee/i,
  /same[- ]day/i,
  /within 24 hours/i,
  /design inspiration/i,
  /maryland license/i,
  /\(681\)|681-534|6815345515/,
];

describe('map push 2026-12-01', () => {
  it('gives every retitled combo a title of 60 characters or fewer and a description of 155 or fewer', () => {
    for (const key of RETITLED_COMBOS) {
      const entry = CONTENT[key];
      expect(entry?.metaTitle, key).toBeTruthy();
      expect(entry!.metaTitle!.length, key).toBeLessThanOrEqual(60);
      expect(entry!.metaDescription!.length, key).toBeLessThanOrEqual(155);
      expect(entry!.h1, key).toBeTruthy();
    }
  });

  it('publishes at least two FAQs on each deepened combo, with no banned promise or literal phone number', () => {
    for (const key of FAQ_COMBOS) {
      const faqs = CONTENT[key]?.faqs ?? [];
      expect(faqs.length, key).toBeGreaterThanOrEqual(2);
      for (const { question, answer } of faqs) {
        for (const pattern of BANNED) {
          expect(`${question} ${answer}`, `${key}: ${pattern}`).not.toMatch(pattern);
        }
      }
    }
  });

  it('never repeats an FAQ answer across the combos and towns touched in this round', () => {
    const answers = [
      ...FAQ_COMBOS.flatMap((key) => (CONTENT[key]?.faqs ?? []).map((f) => f.answer)),
      ...TOWNS.flatMap((slug) => (CITY_DATA[slug]?.faqs ?? []).map((f) => f.answer)),
    ];
    expect(new Set(answers).size).toBe(answers.length);
  });

  it('points every authored town link at a published page', () => {
    const areaSlugs = new Set(ALL_SERVICE_AREAS.map((a) => a.slug));
    for (const slug of TOWNS) {
      const data = CITY_DATA[slug];
      expect(data?.relatedLinks?.length, slug).toBeGreaterThan(0);
      for (const { href } of data!.relatedLinks!) {
        const combo = href.match(/^\/services\/([a-z-]+)\/([a-z-]+)$/);
        if (combo) {
          expect(`${combo[1]}-${combo[2]}` in CONTENT, href).toBe(true);
        }
        // Permit guides are linked once by the template; a second authored
        // link breaks permit-guide-links.test.tsx.
        expect(href.startsWith('/permit-guides/'), href).toBe(false);
      }
      for (const nearby of data!.nearbySlugs ?? []) {
        expect(areaSlugs.has(nearby), nearby).toBe(true);
      }
    }
  });

  it('keeps town titles and descriptions inside the snippet budget', () => {
    for (const slug of ['charles-town-wv', 'leesburg-va'] as const) {
      expect(CITY_DATA[slug].seoTitle!.length, slug).toBeLessThanOrEqual(60);
      expect(CITY_DATA[slug].seoDescription!.length, slug).toBeLessThanOrEqual(155);
    }
  });

  it('ties the combo Service schema to the sitewide business node without a literal phone number', () => {
    const source = fs.readFileSync(
      path.join(process.cwd(), 'src/app/services/[service]/[city]/page.tsx'),
      'utf8'
    );
    expect(source).toContain("'@id': `${BUSINESS.url}/#business`");
    expect(source).toContain('telephone: BUSINESS.phoneRaw');
    expect(source).not.toMatch(/telephone: '\+1/);
  });
});
