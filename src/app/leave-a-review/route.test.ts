// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createRequire } from 'node:module';
import { GET } from './route';

const require = createRequire(import.meta.url);
const sitemapConfig = require('../../../next-sitemap.config.js');
const request = () => new NextRequest('https://www.realelitecontracting.com/leave-a-review');

afterEach(() => vi.unstubAllEnvs());

describe('/leave-a-review', () => {
  it('temporarily redirects to the configured review link without indexing or caching', () => {
    const link = 'https://search.google.com/local/writereview?placeid=test-place';
    vi.stubEnv('GOOGLE_REVIEW_LINK', link);
    const response = GET(request());
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(link);
    expect(response.headers.get('x-robots-tag')).toBe('noindex');
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it.each([undefined, ''])('falls back to /reviews when the review link is %s', (value) => {
    vi.stubEnv('GOOGLE_REVIEW_LINK', value);
    const response = GET(request());
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('https://www.realelitecontracting.com/reviews');
    expect(response.headers.get('x-robots-tag')).toBe('noindex');
  });

  it('reads the current setting for each request', () => {
    vi.stubEnv('GOOGLE_REVIEW_LINK', 'https://g.page/r/test/review');
    expect(GET(request()).headers.get('location')).toBe('https://g.page/r/test/review');
    vi.stubEnv('GOOGLE_REVIEW_LINK', undefined);
    expect(GET(request()).headers.get('location')).toBe('https://www.realelitecontracting.com/reviews');
  });

  it('is excluded from sitemap generation', () => {
    expect(sitemapConfig.exclude).toContain('/leave-a-review');
  });
});
