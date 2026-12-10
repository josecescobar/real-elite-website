/** @type {import('next-sitemap').IConfig} */

/**
 * Pages Next renders on demand (`ƒ` in `next build`) because they read
 * `searchParams`. next-sitemap builds its URL set from build-manifest pages,
 * AMP pages, prerender-manifest routes, and static-export HTML. It never
 * reads the App Router dynamic route table, so these never land in the
 * sitemap unless added here. Listing them does not change rendering: the
 * query-string filters stay request-time.
 *
 * /projects and /reviews are prerendered. A service or city query is rewritten
 * to /projects/filtered or /reviews/filtered, which are excluded below.
 */
const dynamicIndexablePaths = [];

module.exports = {
  siteUrl: 'https://www.realelitecontracting.com',
  generateRobotsTxt: true,
  robotsTxtOptions: {
    policies: [
      { userAgent: '*', allow: '/' },
    ],
  },
  // Keep Next.js metadata routes (OG images, icons, manifest) out of the
  // sitemap — they aren't crawlable HTML pages and just add noise to the
  // Search Console coverage report.
  exclude: [
    '/apple-icon.png',
    '/icon',
    '/manifest.webmanifest',
    '/opengraph-image',
    '/*/opengraph-image',
    '/*/*/opengraph-image',
    '/*/*/*/opengraph-image',
    // Short review redirect, not an indexable landing page.
    '/leave-a-review',
    // Internal tools — noindexed, key-protected, never for crawlers.
    '/review-request',
    '/sales',
    // Preview-only feature, noindexed until approved.
    '/kitchen-visualizer',
    // Filter implementations. Public URLs stay /reviews and /projects.
    '/reviews/filtered',
    '/projects/filtered',
    // Legacy index; now a permanent redirect to /resources.
    '/blog',
    // Syndication feed, not an HTML landing page.
    '/rss.xml',
    // Town-first alternates of /services/{service}/{town}. One indexed URL
    // per intent; see canonicalServicePath in src/lib/town-service-pages.ts.
    '/service-areas/ashburn-va/basements',
    '/service-areas/ashburn-va/kitchens',
    '/service-areas/leesburg-va/basements',
    '/service-areas/leesburg-va/kitchens',
  ],
  // Ensure all pages are included
  changefreq: 'weekly',
  priority: 0.7,
  // A deployment timestamp is not a content modification date. Omit lastmod
  // until each content model exposes a reliable authored/updated value.
  autoLastmod: false,
  sitemapSize: 5000,
  // /sales and /review-request stay out: they are noindexed internal tools
  // listed in `exclude`. (Merged from #168 and #173, same fix; #173's list
  // form kept because its sitemap-coverage test exercises it.)
  additionalPaths: async (config) =>
    Promise.all(dynamicIndexablePaths.map((route) => config.transform(config, route))),
};
