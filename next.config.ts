import { parseBookingUrl } from './src/lib/booking';
import type { NextConfig } from 'next';
// Imported from its own dependency-free module, NOT from
// service-city-content: Next loads this config outside the app's module
// graph, where the `@/` alias does not resolve, so reaching through a module
// that uses aliased imports fails the build with "Cannot find module
// './src/lib/claims'". Vitest resolves `@/` fine, so the whole test suite
// passed while the build was broken. Keep this import chain alias-free.
import { RETIRED_COMBOS, splitComboKey } from './src/lib/retired-combos';

/**
 * Content-Security-Policy.
 *
 * 'unsafe-inline' in script-src is required: pages are statically
 * generated, so per-request nonces aren't possible, and Next's
 * bootstrapping plus the GTM/GA4/Clarity init snippets are inline.
 * The allowlist still blocks scripts from any unlisted origin.
 *
 * Allowed third parties (all env-gated in src/app/layout.tsx):
 *  - Google Tag Manager / GA4: googletagmanager.com, google-analytics.com,
 *    plus the three hosts in GA4_COLLECT_ORIGINS below
 *  - Microsoft Clarity: clarity.ms (+ c.bing.com beacons)
 *  - vercel.live / pusher.com: the preview-deployment feedback toolbar
 *  - www.google.com: the Google Maps embed on /contact. This is a frame-src
 *    entry only — the embed is a plain <iframe>, it loads no script here.
 *    Without it the map silently fails to render (the iframe box lays out at
 *    full size, but Chrome refuses to frame it and logs a CSP violation).
 *  - challenges.cloudflare.com: Cloudflare Turnstile on the estimate form
 *    (lazy-loaded script, challenge iframe, and siteverify is server-side;
 *    the widget still connects to Cloudflare from the browser).
 */
/**
 * Where gtag.js actually sends GA4 hits (connect-src only).
 *
 * Measured 2026-11-30 against the live site in Chrome: every hit goes to
 * `https://analytics.google.com/g/collect`, and when that fails gtag retries
 * on `https://www.google.com/g/collect`. Neither was allowed, so every GA4
 * hit from Chrome was refused by this policy and the property recorded almost
 * no traffic. `https://*.analytics.google.com` does NOT cover the bare host:
 * a CSP wildcard matches subdomains only.
 *
 * `stats.g.doubleclick.net` is the companion ping gtag sends with the first
 * hit of a session. `next.config.test.ts` pins all three.
 */
const GA4_COLLECT_ORIGINS =
  'https://analytics.google.com https://www.google.com https://stats.g.doubleclick.net';

/** Cloudflare Turnstile (estimate form): needed in every environment. */
const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com';

export function buildContentSecurityPolicy({
  nodeEnv = process.env.NODE_ENV,
  vercelEnv = process.env.VERCEL_ENV,
  bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL,
}: {
  nodeEnv?: string;
  vercelEnv?: string;
  bookingUrl?: string;
} = {}): string {
  const target = parseBookingUrl(bookingUrl);
  const bookingSrc = target ? ` ${target.origin}` : '';
  const previewFeedback = vercelEnv === 'production' ? '' : ' https://vercel.live';
  const previewSocket = vercelEnv === 'production' ? '' : ' wss://*.pusher.com';

  return [
    "default-src 'self'",
    // 'unsafe-eval' is development-only: React Refresh / React DevTools need
    // eval() under next dev. Production builds never include it.
    `script-src 'self' 'unsafe-inline'${nodeEnv === 'production' ? '' : " 'unsafe-eval'"} https://www.googletagmanager.com https://www.clarity.ms https://*.clarity.ms${previewFeedback} ${TURNSTILE_ORIGIN}${bookingSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com https://*.clarity.ms https://c.bing.com${previewFeedback}`,
    "font-src 'self' data:",
    `connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com ${GA4_COLLECT_ORIGINS} https://*.clarity.ms https://c.bing.com${previewFeedback}${previewSocket} ${TURNSTILE_ORIGIN}${bookingSrc}`,
    `frame-src https://www.googletagmanager.com https://www.google.com${previewFeedback} ${TURNSTILE_ORIGIN}${bookingSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
}

const contentSecurityPolicy = buildContentSecurityPolicy();

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
];

const nextConfig: NextConfig = {
  // Pin the workspace root so Turbopack doesn't infer it from a stray
  // package-lock.json higher up the tree (e.g. in the home directory).
  turbopack: {
    root: __dirname,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // Next 16 restricts delivered quality to this allowlist. 75 is the
    // efficient default; 82 is used for the premium blog/featured imagery
    // so high-resolution photos render crisp without bloating page weight.
    qualities: [75, 82, 90],
    // Drop 2048/3840 from the default srcset. Full-bleed heroes already
    // declare sizes="100vw"; a 1920w webp is enough for desktop and keeps
    // the optimizer from encoding unused 2x/4K variants.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // All site imagery is self-hosted in /public/images — no remote image
    // sources are allowed. If a remote CDN is ever needed again, add it to
    // remotePatterns here AND to the CSP img-src above, together.
  },
  async headers() {
    const markdownContentType = [
      { key: 'Content-Type', value: 'text/markdown; charset=utf-8' },
    ];
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      { source: '/:file.md', headers: markdownContentType },
      { source: '/:dir/:file.md', headers: markdownContentType },
    ];
  },
  async rewrites() {
    // beforeFiles runs before the static /reviews and /projects pages match.
    // afterFiles would never see these URLs. The query string is forwarded, so
    // the dynamic route returns only the matching cards in the document HTML.
    return {
      beforeFiles: [
        {
          source: '/reviews',
          has: [{ type: 'query', key: 'service' }],
          destination: '/reviews/filtered',
        },
        {
          source: '/projects',
          has: [{ type: 'query', key: 'service' }],
          destination: '/projects/filtered',
        },
        {
          source: '/projects',
          has: [{ type: 'query', key: 'city' }],
          destination: '/projects/filtered',
        },
      ],
    };
  },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      // The old social image contains an unsupported ranking; serve the current card.
      { source: '/images/og-image.jpg', destination: '/opengraph-image', statusCode: 301 },
      // Unconfirmed case studies are retained as drafts (REA-55).
      { source: '/projects/composite-deck-build-martinsburg', destination: '/projects', statusCode: 301 },
      { source: '/projects/new-construction-framing-to-finish', destination: '/projects', statusCode: 301 },
      { source: '/projects/signature-kitchen-remodel-eastern-panhandle', destination: '/projects', statusCode: 301 },
      { source: '/projects/stone-facade-exterior-upgrade', destination: '/projects', statusCode: 301 },
      { source: '/projects/victorian-roof-replacement-martinsburg-wv', destination: '/projects', statusCode: 301 },
      { source: '/projects/walk-in-shower-bathroom-remodel', destination: '/projects', statusCode: 301 },
      { source: '/about.html', destination: '/about', statusCode: 301 },
      { source: '/services.html', destination: '/services', permanent: true },
      { source: '/contact.html', destination: '/contact', permanent: true },
      { source: '/gallery.html', destination: '/gallery', permanent: true },
      { source: '/reviews.html', destination: '/reviews', permanent: true },
      // The legacy editorial index must be an HTTP redirect rather than a
      // prerendered page with a client-side/meta redirect. This preserves the
      // article URLs while consolidating the index into the Resource Center.
      { source: '/blog', destination: '/resources', permanent: true },
      // Paving consolidated into the dedicated /paving pillar (hub + service
      // templates + location pages). The old single-service page redirects in.
      { source: '/services/paving', destination: '/paving', permanent: true },
      // Guides consolidated into the Resource Center. Browse URLs moved to
      // /resources; article URLs at /blog/[slug] are canonical and unchanged.
      { source: '/guides', destination: '/resources', permanent: true },
      { source: '/guides/:category', destination: '/resources/:category', permanent: true },

      // Hagerstown's area page is published (REA-2283, 2026-10-09). Do not
      // redirect /service-areas/hagerstown-md. The paving location URL still
      // has no page, so it stays on the paving index. The five service+city
      // combos stay retired and land on the area page.
      { source: '/paving/locations/hagerstown-md', destination: '/paving', permanent: true },

      // Tier C — the ten service+area pages retired on 2026-09-18, generated
      // from the same declaration that un-published them so the two cannot
      // drift. RETIRED_COMBOS in src/lib/service-city-content.ts carries the
      // evidence for each and the rule that picks its destination.
      //
      // Generated rather than hand-listed because the combo route sets
      // dynamicParams = false: a key removed from CONTENT with no matching
      // redirect is a hard 404, and two hand-maintained lists is how that
      // happens. The retired-combo redirect test asserts these rules are
      // literal, unconditional, permanent, and land on a page that exists.
      ...Object.entries(RETIRED_COMBOS).map(([key, destination]) => {
        const { service, city } = splitComboKey(key);
        return {
          source: `/services/${service}/${city}`,
          destination,
          permanent: true,
        };
      }),
    ];
  },
};

export default nextConfig;
