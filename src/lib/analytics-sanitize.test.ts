import { describe, it, expect } from 'vitest';
import {
  redactPii,
  sanitizeEventParams,
  sanitizePathForAnalytics,
  sanitizeUrlForAnalytics,
} from '@/lib/analytics-sanitize';

const SITE = 'https://www.realelitecontracting.com';

describe('sanitizeUrlForAnalytics', () => {
  it('drops the Codex repro: ?email=…&phone=…', () => {
    expect(
      sanitizeUrlForAnalytics(`${SITE}/?email=customer%40example.com&phone=2025550142`)
    ).toBe(`${SITE}/`);
  });

  it.each(['email', 'e', 'phone', 'tel', 'name', 'first', 'last', 'address', 'zip', 'Email', 'PHONE'])(
    'drops the %s parameter whatever its value',
    (key) => {
      expect(sanitizeUrlForAnalytics(`${SITE}/contact?${key}=anything&service=decks`)).toBe(
        `${SITE}/contact?service=decks`
      );
    }
  );

  it('keeps attribution parameters untouched', () => {
    const url = `${SITE}/paving?utm_source=google&utm_medium=cpc&utm_campaign=spring&gclid=Cj0KCQ1234567890123&gbraid=1&wbraid=2&msclkid=3&fbclid=4`;
    expect(sanitizeUrlForAnalytics(url)).toBe(url);
  });

  it('redacts an email or phone hiding under an unknown key', () => {
    const clean = sanitizeUrlForAnalytics(
      `${SITE}/x?contact=jane%40example.com&cb=%28202%29+555-0142&q=+1-202-555-0142&service=roofing`
    );
    expect(clean).not.toMatch(/jane|example\.com|555/);
    expect(clean).toContain('service=roofing');
    expect(new URL(clean).searchParams.get('contact')).toBe('(redacted)');
  });

  it('strips the fragment and any credentials', () => {
    expect(sanitizeUrlForAnalytics(`https://user:pw@www.realelitecontracting.com/contact#estimate`)).toBe(
      `${SITE}/contact`
    );
  });

  it('redacts an email in the path', () => {
    expect(sanitizeUrlForAnalytics(`${SITE}/unsubscribe/jane@example.com`)).not.toContain('jane');
  });

  it('leaves an ordinary URL alone', () => {
    expect(sanitizeUrlForAnalytics(`${SITE}/services/decks/ashburn-va`)).toBe(
      `${SITE}/services/decks/ashburn-va`
    );
    expect(sanitizeUrlForAnalytics(`${SITE}/reviews?service=roofing`)).toBe(`${SITE}/reviews?service=roofing`);
    expect(sanitizeUrlForAnalytics('https://www.google.com/')).toBe('https://www.google.com/');
  });

  it('gives up safely on something that is not a URL', () => {
    expect(sanitizeUrlForAnalytics('not a url?email=jane@example.com#x')).toBe('not a url');
    expect(sanitizeUrlForAnalytics('')).toBe('');
    expect(sanitizeUrlForAnalytics(undefined)).toBe('');
  });
});

describe('sanitizePathForAnalytics', () => {
  it('applies the same rules to a path + query', () => {
    expect(sanitizePathForAnalytics('/contact?email=a%40b.co&utm_source=google')).toBe(
      '/contact?utm_source=google'
    );
    expect(sanitizePathForAnalytics('/')).toBe('/');
  });
});

describe('redactPii / sanitizeEventParams', () => {
  it('leaves ordinary labels, prices and short numbers alone', () => {
    for (const text of ['sticky_mobile', '$25k – $50k', 'Roofing', 'ZIP 25401', 'step 3 of 3']) {
      expect(redactPii(text)).toBe(text);
    }
  });

  it('keeps non-string values and cleans strings', () => {
    expect(
      sanitizeEventParams({ step: 2, ok: true, none: undefined, who: 'jane@example.com', page_path: '/a?tel=1' })
    ).toEqual({ step: 2, ok: true, none: undefined, who: '(redacted)', page_path: '/a' });
  });
});
