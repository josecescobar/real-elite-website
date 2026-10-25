import { describe, expect, it } from 'vitest';
import { ALL_SERVICE_AREAS, CITY_DATA } from '@/lib/constants';
import { areaLocalParagraphs, areaServeAnswer, comboHeroLead } from '@/lib/area-page-copy';

describe('area local copy', () => {
  it('does not add a Maryland license caveat', () => {
    for (const area of ALL_SERVICE_AREAS.filter((row) => row.state === 'MD')) {
      const data = CITY_DATA[area.slug];
      if (!data) continue;
      const text = [...areaLocalParagraphs(area, data), areaServeAnswer(area)].join(' ');
      expect(text, area.slug).not.toMatch(/no Maryland contractor license/i);
      expect(text, area.slug).not.toMatch(/not licensed in Maryland/i);
      expect(text, area.slug).not.toMatch(/licensed and insured in West Virginia, Virginia and Pennsylvania/i);
    }
  });

  it('links a town to its parent county by name', () => {
    const leesburg = ALL_SERVICE_AREAS.find((area) => area.slug === 'leesburg-va');
    expect(leesburg).toBeTruthy();
    const text = areaLocalParagraphs(leesburg!, CITY_DATA['leesburg-va']).join(' ');
    expect(text).toContain('Loudoun County');
    expect(text).toContain('Leesburg');
    expect(comboHeroLead(leesburg!, 'Bathrooms')).toContain('Loudoun County');
  });

  it('names child towns on a county page', () => {
    const loudoun = ALL_SERVICE_AREAS.find((area) => area.slug === 'loudoun-county-va');
    expect(loudoun).toBeTruthy();
    const text = comboHeroLead(loudoun!, 'Bathrooms');
    expect(text).toContain('Leesburg');
    expect(text).toContain('wider market');
  });
});
