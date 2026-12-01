import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  captureFirstTouch,
  getAttribution,
  attributionPayload,
  resetAttributionMemoryForTests,
} from '@/lib/attribution';

/** Minimal in-memory sessionStorage stand-in. */
function makeStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
  };
}

function stubEnv(opts: {
  search?: string;
  referrer?: string;
  host?: string;
  pathname?: string;
  storage?: ReturnType<typeof makeStorage>;
}) {
  const storage = opts.storage ?? makeStorage();
  vi.stubGlobal('window', {
    sessionStorage: storage,
    location: {
      search: opts.search ?? '',
      host: opts.host ?? 'www.realelitecontracting.com',
      pathname: opts.pathname ?? '/',
    },
  });
  vi.stubGlobal('document', { referrer: opts.referrer ?? '' });
  return storage;
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetAttributionMemoryForTests();
});

describe('captureFirstTouch', () => {
  it('captures utm params and the landing path', () => {
    stubEnv({
      search: '?utm_source=google&utm_medium=lsa&utm_campaign=spring',
      pathname: '/services/roofing',
    });
    captureFirstTouch();
    expect(getAttribution()).toEqual({
      utmSource: 'google',
      utmMedium: 'lsa',
      utmCampaign: 'spring',
      utmTerm: undefined,
      utmContent: undefined,
      referrer: undefined,
      landingPath: '/services/roofing?utm_source=google&utm_medium=lsa&utm_campaign=spring',
    });
  });

  it('records an external referrer host but ignores our own domain', () => {
    stubEnv({ referrer: 'https://www.bing.com/search?q=roofer', host: 'www.realelitecontracting.com' });
    captureFirstTouch();
    expect(getAttribution()?.referrer).toBe('www.bing.com');

    // A different visit: new document, new session.
    vi.unstubAllGlobals();
    resetAttributionMemoryForTests();
    stubEnv({ referrer: 'https://www.realelitecontracting.com/about', host: 'www.realelitecontracting.com' });
    captureFirstTouch();
    expect(getAttribution()?.referrer).toBeUndefined();
  });

  it('is first-touch: a later call never overwrites the stored record', () => {
    const storage = stubEnv({ search: '?utm_source=google' });
    captureFirstTouch();
    // Simulate a same-session navigation that lost the params.
    vi.unstubAllGlobals();
    stubEnv({ search: '?utm_source=facebook', storage });
    captureFirstTouch();
    expect(getAttribution()?.utmSource).toBe('google');
  });

  it('clips over-long values to 200 chars', () => {
    stubEnv({ search: `?utm_campaign=${'x'.repeat(500)}` });
    captureFirstTouch();
    expect(getAttribution()?.utmCampaign).toHaveLength(200);
  });
});

describe('captureFirstTouch — ad clicks and blocked storage', () => {
  it('reads a Google Ads click ID as google / cpc when there is no utm tag', () => {
    stubEnv({ search: '?gclid=abc123', referrer: 'https://www.google.com/', pathname: '/services/roofing' });
    captureFirstTouch();
    expect(getAttribution()).toMatchObject({
      utmSource: 'google',
      utmMedium: 'cpc',
      referrer: 'www.google.com',
      landingPath: '/services/roofing?gclid=abc123',
    });
  });

  it('does not store a personal query parameter in the landing path', () => {
    stubEnv({ search: '?email=jane%40example.com&utm_source=google', pathname: '/contact' });
    captureFirstTouch();
    expect(getAttribution()?.landingPath).toBe('/contact?utm_source=google');
  });

  it('redacts an email or phone inside a utm value before it is stored or posted', () => {
    stubEnv({
      search: '?utm_source=jane%40example.com&utm_medium=cpc&utm_campaign=2025550142&utm_term=jane%40example.com',
      pathname: '/contact',
    });
    captureFirstTouch();
    const payload = attributionPayload();
    expect(JSON.stringify(payload)).not.toMatch(/jane|example\.com|2025550142/);
    expect(payload).toMatchObject({
      utmSource: '(redacted)',
      utmMedium: 'cpc',
      utmCampaign: '(redacted)',
    });
    expect(JSON.stringify(getAttribution())).not.toMatch(/jane|2025550142/);
  });

  it('lets an explicit utm tag win over the click ID', () => {
    stubEnv({ search: '?utm_source=newsletter&utm_medium=email&gclid=abc123' });
    captureFirstTouch();
    expect(getAttribution()).toMatchObject({ utmSource: 'newsletter', utmMedium: 'email' });
  });

  it('leaves an organic Google visit untagged, with the referrer', () => {
    stubEnv({ referrer: 'https://www.google.com/', pathname: '/services/decks/ashburn-va' });
    captureFirstTouch();
    const a = getAttribution();
    expect(a?.utmSource).toBeUndefined();
    expect(attributionPayload()).toEqual({
      referrer: 'www.google.com',
      landingPath: '/services/decks/ashburn-va',
    });
  });

  it('keeps the first touch for this document when sessionStorage is blocked', () => {
    const blocked = {
      ...makeStorage(),
      getItem: (_k: string): string | null => {
        throw new Error('blocked');
      },
      setItem: (_k: string, _v: string): undefined => {
        throw new Error('blocked');
      },
    };
    stubEnv({ referrer: 'https://www.google.com/', pathname: '/landing', storage: blocked });
    captureFirstTouch();
    // A client navigation later in the same document: no params, own referrer.
    vi.unstubAllGlobals();
    stubEnv({ pathname: '/contact', storage: blocked });
    captureFirstTouch();
    expect(attributionPayload()).toEqual({ referrer: 'www.google.com', landingPath: '/landing' });
  });
});

describe('getAttribution', () => {
  it('returns null when nothing was captured', () => {
    stubEnv({});
    expect(getAttribution()).toBeNull();
  });

  it('returns null during SSR (no window)', () => {
    expect(getAttribution()).toBeNull();
  });
});

describe('attributionPayload', () => {
  it('flattens to string fields and drops undefined ones', () => {
    stubEnv({ search: '?utm_source=google&utm_medium=cpc', pathname: '/' });
    captureFirstTouch();
    expect(attributionPayload()).toEqual({
      utmSource: 'google',
      utmMedium: 'cpc',
      landingPath: '/?utm_source=google&utm_medium=cpc',
    });
  });

  it('is an empty object when there is no attribution', () => {
    stubEnv({});
    expect(attributionPayload()).toEqual({});
  });
});

describe('SSR safety', () => {
  it('captureFirstTouch does not throw without a window', () => {
    expect(() => captureFirstTouch()).not.toThrow();
  });
});
