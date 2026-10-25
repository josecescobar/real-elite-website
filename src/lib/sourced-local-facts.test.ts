import { describe, expect, it } from 'vitest';
import { CITY_DATA } from '@/lib/constants';
import { CONTENT } from '@/lib/service-city-content';
import { AREA_PAGE_LOCAL_FACTS, SERVICE_PAGE_LOCAL_FACTS } from '@/lib/sourced-local-facts';

const BANNED = [
  /on this page/i,
  /on this row/i,
  /street list/i,
  /\binventory\b/i,
  /the figure/i,
  /\bJose\b/,
  /\bMiguel\b/,
  /Escobar/,
  /Capacho/,
  /\b\d{3}[-.)]\d{3}[-.]\d{4}\b/,
  /maryland license/i,
  /not licensed/i,
];

function allCopy(): string[] {
  return [...Object.values(AREA_PAGE_LOCAL_FACTS), ...Object.values(SERVICE_PAGE_LOCAL_FACTS)];
}

describe('sourced local facts', () => {
  it('keeps every area key on a published city row', () => {
    for (const slug of Object.keys(AREA_PAGE_LOCAL_FACTS)) {
      expect(CITY_DATA[slug], slug).toBeTruthy();
    }
  });

  it('keeps every service key on a published content row', () => {
    for (const key of Object.keys(SERVICE_PAGE_LOCAL_FACTS)) {
      expect(key in CONTENT, key).toBe(true);
    }
  });

  it('includes Maryland towns and does not add a license caveat', () => {
    for (const slug of ['aspen-hill-md', 'silver-spring-md', 'rockville-md', 'ellicott-city-md']) {
      expect(AREA_PAGE_LOCAL_FACTS[slug], slug).toBeTruthy();
    }
    for (const paragraph of allCopy()) {
      expect(paragraph).not.toMatch(/not licensed|no license|license caveat|maryland license|unlicensed/i);
    }
  });

  it('does not use editorial self-reference, owner names, or new phone numbers', () => {
    for (const paragraph of allCopy()) {
      for (const pattern of BANNED) {
        expect(paragraph).not.toMatch(pattern);
      }
    }
  });

  it('does not promote area-wide ages into the street claims that failed review', () => {
    const aspen = AREA_PAGE_LOCAL_FACTS['aspen-hill-md'];
    expect(aspen).not.toMatch(/mid-1960s.{0,80}(Georgia|Connecticut)/i);
    expect(aspen).not.toMatch(/(Georgia|Connecticut).{0,80}mid-1960s/i);

    const silver = AREA_PAGE_LOCAL_FACTS['silver-spring-md'];
    expect(silver).not.toMatch(/late 1950s.{0,40}(Wayne|Sligo)/i);
    expect(silver).not.toMatch(/(Wayne|Sligo).{0,40}late 1950s/i);

    expect(AREA_PAGE_LOCAL_FACTS['derwood-md']).not.toMatch(/Metro edge/i);
    expect(AREA_PAGE_LOCAL_FACTS['dunn-loring-va']).not.toMatch(/Gallows Road rambler/i);
    expect(AREA_PAGE_LOCAL_FACTS['lansdowne-va']).not.toMatch(/custom homes from the 2000s|production homes from the 1990s/i);
    expect(AREA_PAGE_LOCAL_FACTS['lansdowne-va']).toMatch(/12,427/);
    expect(AREA_PAGE_LOCAL_FACTS['lansdowne-va']).not.toMatch(/the figure/i);
  });
});
