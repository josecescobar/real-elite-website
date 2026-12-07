import { describe, it, expect } from 'vitest';
import { classifyLeadSource, describeLeadSource, leadSourceNote } from '@/lib/lead-source';

describe('classifyLeadSource', () => {
  it.each([
    [{ referrer: 'www.google.com' }, 'Organic search'],
    [{ referrer: 'google.co.uk' }, 'Organic search'],
    [{ referrer: 'www.bing.com' }, 'Organic search'],
    [{ referrer: 'duckduckgo.com' }, 'Organic search'],
    [{ referrer: 'gemini.google.com' }, 'AI assistant'],
    [{ referrer: 'chatgpt.com' }, 'AI assistant'],
    [{ referrer: 'm.facebook.com' }, 'Social'],
    [{ referrer: 'nextdoor.com' }, 'Social'],
    [{ referrer: 'www.thumbtack.com' }, 'Referral'],
    [{ referrer: 'notgoogle.com.evil.example' }, 'Referral'],
    [{ utmSource: 'google', utmMedium: 'cpc' }, 'Paid'],
    [{ utmSource: 'google', utmMedium: 'lsa' }, 'Paid'],
    [{ utmSource: 'newsletter', utmMedium: 'email' }, 'Campaign'],
    [{ utmSource: 'gbp' }, 'Campaign'],
    [{ landingPath: '/' }, 'Direct'],
    [{}, 'Direct'],
  ] as const)('%j → %s', (input, channel) => {
    expect(classifyLeadSource(input)).toBe(channel);
  });

  it('lets a campaign tag win over the referrer', () => {
    expect(
      classifyLeadSource({ utmSource: 'google', utmMedium: 'cpc', referrer: 'www.google.com' })
    ).toBe('Paid');
  });
});

describe('describeLeadSource', () => {
  it('names the channel and the referring host', () => {
    expect(describeLeadSource({ referrer: 'www.google.com', landingPath: '/x' })).toBe(
      'Organic search (www.google.com) · County: unknown'
    );
  });

  it('spells out source / medium / campaign for a tagged visit', () => {
    expect(
      describeLeadSource({ utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'spring' })
    ).toBe('Paid: google / cpc / spring · County: unknown');
  });

  it('separates a real direct visit from one where nothing was captured', () => {
    expect(describeLeadSource({ landingPath: '/contact' })).toBe('(direct) · County: unknown');
    expect(describeLeadSource({})).toBe('(direct) — nothing captured in the browser · County: unknown');
  });
});

describe('leadSourceNote', () => {
  it('is one line with the source and the landing page', () => {
    expect(leadSourceNote({ referrer: 'www.google.com', landingPath: '/services/roofing' })).toBe(
      'Website source: Organic search (www.google.com) · County: unknown · Landing page: /services/roofing'
    );
  });

  it('is null when nothing was captured, so the record is left alone', () => {
    expect(leadSourceNote({})).toBeNull();
  });
});

 it('keeps county on the email source line', () => {
   expect(describeLeadSource({ zip: '21029' })).toContain('County: howard-county-md');
 });
