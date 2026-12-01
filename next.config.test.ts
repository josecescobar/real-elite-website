import { describe, expect, it } from 'vitest';
import { buildContentSecurityPolicy } from './next.config';

describe('buildContentSecurityPolicy', () => {
  it('removes preview feedback origins from Vercel production', () => {
    const policy = buildContentSecurityPolicy({
      nodeEnv: 'production',
      vercelEnv: 'production',
    });

    expect(policy).not.toContain('vercel.live');
    expect(policy).not.toContain('wss://*.pusher.com');
    expect(policy).not.toContain("'unsafe-eval'");
  });

  it('keeps preview feedback origins on Vercel previews', () => {
    const policy = buildContentSecurityPolicy({
      nodeEnv: 'production',
      vercelEnv: 'preview',
    });

    expect(policy).toContain('https://vercel.live');
    expect(policy).toContain('wss://*.pusher.com');
    expect(policy).not.toContain("'unsafe-eval'");
  });

  it('allows Cloudflare Turnstile for script, frame and connect in production and preview', () => {
    for (const vercelEnv of ['production', 'preview']) {
      const policy = buildContentSecurityPolicy({ nodeEnv: 'production', vercelEnv });
      for (const directive of ['script-src', 'frame-src', 'connect-src']) {
        const clause = policy.split(';').find((part) => part.trim().startsWith(directive));
        expect(clause, `${vercelEnv} ${directive}`).toContain('https://challenges.cloudflare.com');
      }
    }
  });

  /**
   * Measured 2026-11-30 in Chrome against the live site: gtag.js posts every
   * GA4 hit to https://analytics.google.com/g/collect and retries on
   * https://www.google.com/g/collect. Both were refused by connect-src, so
   * GA4 recorded almost none of the site's traffic. `*.analytics.google.com`
   * does not match the bare host.
   */
  it('lets GA4 hits through connect-src in production and preview', () => {
    for (const vercelEnv of ['production', 'preview']) {
      const policy = buildContentSecurityPolicy({ nodeEnv: 'production', vercelEnv });
      const sources = policy
        .split(';')
        .find((part) => part.trim().startsWith('connect-src'))!
        .trim()
        .split(/\s+/);
      for (const origin of [
        'https://analytics.google.com',
        'https://www.google.com',
        'https://stats.g.doubleclick.net',
        'https://*.google-analytics.com',
        'https://*.analytics.google.com',
      ]) {
        expect(sources, `${vercelEnv} connect-src`).toContain(origin);
      }
    }
  });

  it('does not let Google or DoubleClick serve scripts', () => {
    const policy = buildContentSecurityPolicy({ nodeEnv: 'production', vercelEnv: 'production' });
    const scriptSrc = policy.split(';').find((part) => part.trim().startsWith('script-src'))!;
    expect(scriptSrc).not.toContain('https://www.google.com');
    expect(scriptSrc).not.toContain('doubleclick');
    expect(scriptSrc).not.toContain('analytics.google.com');
  });
});
