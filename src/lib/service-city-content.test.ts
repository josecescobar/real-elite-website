import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import nodePath from 'node:path';
import {
  CONTENT,
  COMBO_CITY_SLUGS,
  FEATURED_SERVICE_SLUGS,
  defaultComboTitle,
  defaultComboDescription,
  serviceHrefForArea,
  comboPublishesPricing,
  unconfirmedClaimIdsInCombo,
  splitComboKey,
  RETIRED_COMBOS,
} from '@/lib/service-city-content';
import {
  SERVICES,
  ALL_SERVICE_AREAS,
  SERVICE_AREA_CATALOG,
  CITY_DATA,
  LUXURY_CITY_SLUGS,
  formatAreaPlace,
  servicePillarHref,
} from '@/lib/constants';
import { TITLE_MAX } from '@/lib/seo';
import { getAllPosts, getPostBySlug } from '@/lib/blog';

const SERVICE_SLUGS = new Set<string>(SERVICES.map((s) => s.slug));
const AREA_SLUGS = new Set<string>(ALL_SERVICE_AREAS.map((a) => a.slug));
const BLOG_SLUGS = new Set<string>(getAllPosts().map((p) => p.slug));

/** Split a CONTENT key the same way the route and the sitemap redirects do. */
function splitKey(key: string) {
  return splitComboKey(key);
}

/** A longer town slug must not match a shorter one that shares its ending. */
function keyMatchesCity(key: string, city: string): boolean {
  if (!key.endsWith(`-${city}`)) return false;
  const service = key.slice(0, key.length - city.length - 1);
  return (FEATURED_SERVICE_SLUGS as readonly string[]).includes(service);
}

describe('service+city combo coverage', () => {
  /**
   * The route resolves a combo's city against ALL_SERVICE_AREAS and calls
   * notFound() when the lookup misses. A combo whose city is absent from that
   * list therefore ships as a hard 404 even though generateStaticParams built
   * it — which is exactly how the WV cities were unreachable before: the
   * lookup ran against EXPANSION_SERVICE_AREAS, which holds VA/MD only.
   */
  it('resolves every CONTENT key to a real service and a real service area', () => {
    for (const key of Object.keys(CONTENT)) {
      const { service, city } = splitKey(key);
      expect(SERVICE_SLUGS, `${key}: unknown service "${service}"`).toContain(service);
      expect(AREA_SLUGS, `${key}: city "${city}" is not in ALL_SERVICE_AREAS`).toContain(city);
    }
  });

  it('keeps every combo city slug resolvable and unique', () => {
    expect(new Set(COMBO_CITY_SLUGS).size).toBe(COMBO_CITY_SLUGS.length);
    for (const slug of COMBO_CITY_SLUGS) {
      expect(AREA_SLUGS, `combo city "${slug}" is not a known service area`).toContain(slug);
    }
  });

  it('only keys combos off featured services', () => {
    const featured = new Set<string>(FEATURED_SERVICE_SLUGS);
    for (const key of Object.keys(CONTENT)) {
      expect(featured).toContain(splitKey(key).service);
    }
  });
});

describe('home-turf WV roofing pages', () => {
  // The Eastern Panhandle towns are the closest, highest-intent markets and
  // the reason these combos exist. Losing them would be a silent regression.
  it.each(['martinsburg-wv', 'charles-town-wv'])(
    'publishes roofing for %s',
    (city) => {
      expect(Object.keys(CONTENT)).toContain(`roofing-${city}`);
    }
  );

  it.each(['martinsburg-wv', 'charles-town-wv'])(
    'answers the cost query on %s with a real price range',
    (city) => {
      const entry = CONTENT[`roofing-${city}` as keyof typeof CONTENT];
      expect(entry?.metaTitle).toMatch(/Roofing Contractor/);
      expect(entry?.h1).toMatch(/Roofing Contractor/);
      expect(entry?.metaDescription).toMatch(/roofers/i);
      const body = entry!.paragraphs.join(' ');
      expect(body).toMatch(/\$[\d,]+ to \$[\d,]+/);
    }
  );
});

describe('service-area / city-data contract', () => {
  /**
   * /service-areas/[slug] builds its params from ALL_SERVICE_AREAS but calls
   * notFound() when CITY_DATA has no matching entry, so an area added without
   * one ships as a generated 404. Adding Brambleton is exactly the change that
   * could trip this.
   */
  it('gives every service area a CITY_DATA entry', () => {
    const missing = ALL_SERVICE_AREAS.filter((a) => !CITY_DATA[a.slug]).map((a) => a.slug);
    expect(missing, 'these areas would build a 404 page').toEqual([]);
  });

  it('leaves no CITY_DATA entry without a service area', () => {
    // Staged rows keep their copy so flipping status back to active republishes
    // the page. They are catalog rows, not orphans. A key with no catalog row
    // is still a failure.
    const slugs = new Set<string>(SERVICE_AREA_CATALOG.map((a) => a.slug));
    const orphans = Object.keys(CITY_DATA).filter((s) => !slugs.has(s));
    expect(orphans, 'CITY_DATA entries with no catalog row').toEqual([]);
  });

  it('keeps service-area slugs unique after dedupe', () => {
    const slugs = ALL_SERVICE_AREAS.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe('Loudoun luxury outdoor living', () => {
  // Decks are the only luxury line holding top-10 positions in Loudoun, so the
  // deck combos there must route to the consultation funnel, not a free
  // estimate. That depends on the city being flagged luxury.
  it.each(['brambleton-va', 'ashburn-va', 'leesburg-va', 'loudoun-county-va'])(
    'treats %s as a luxury market',
    (city) => {
      expect(LUXURY_CITY_SLUGS.has(city)).toBe(true);
    }
  );

  it('publishes a dedicated Brambleton deck page', () => {
    expect(Object.keys(CONTENT)).toContain('decks-brambleton-va');
  });

  it('gives every Loudoun deck page its own snippet', () => {
    const titles = ['brambleton-va', 'ashburn-va', 'leesburg-va', 'loudoun-county-va'].map(
      (city) => CONTENT[`decks-${city}` as keyof typeof CONTENT]?.metaTitle
    );
    for (const t of titles) expect(t, 'missing metaTitle override').toBeTruthy();
    // Distinct titles are what keep the neighbouring pages from competing.
    expect(new Set(titles).size).toBe(titles.length);
  });
});

describe('Eastern Panhandle home-turf coverage', () => {
  /**
   * These carry the site's best commercial positions — basement queries in
   * Ranson at 3.2 and Inwood at 5.7 — and were previously answered by generic
   * /service-areas/ pages. Every home-turf combo gets its own snippet; the
   * generic "Expert X services in Y" template is what lost the clicks.
   */
  const WV_COMBOS = [
    'roofing-martinsburg-wv',
    'roofing-charles-town-wv',
    'basements-ranson-wv',
    'basements-inwood-wv',
    'basements-charles-town-wv',
    'decks-martinsburg-wv',
  ];

  it.each(WV_COMBOS)('publishes %s', (key) => {
    expect(Object.keys(CONTENT)).toContain(key);
  });

  it.each(WV_COMBOS)('%s overrides both snippet fields', (key) => {
    const entry = CONTENT[key as keyof typeof CONTENT];
    expect(entry!.metaTitle, `${key} has no metaTitle`).toBeTruthy();
    expect(entry!.metaDescription, `${key} has no metaDescription`).toBeTruthy();
  });

  it.each(WV_COMBOS)('%s leads with a concrete published figure', (key) => {
    // Every home-turf snippet quotes a number the site already publishes
    // elsewhere: the roof range, the deck per-square-foot rates, or the egress
    // window cost. None of them invents a figure that appears nowhere else.
    expect(CONTENT[key as keyof typeof CONTENT]!.metaDescription).toMatch(/\$[\d,]+/);
  });
});

describe('REA-791 home-turf service pages', () => {
  const PAGES = [
    'kitchens-martinsburg-wv',
    'kitchens-charles-town-wv',
    'bathrooms-martinsburg-wv',
    'bathrooms-charles-town-wv',
    'basements-martinsburg-wv',
    'additions-martinsburg-wv',
    'additions-charles-town-wv',
    'decks-charles-town-wv',
  ] as const;

  it.each(PAGES)('publishes %s with WV062432 and no banned claims', (key) => {
    const entry = CONTENT[key];
    expect(entry, key).toBeTruthy();
    const body = entry!.paragraphs.join('\n');
    expect(body).toContain('WV Contractor License WV062432');
    expect(body).not.toMatch(/veteran-owned|24\/7|years of experience|\bawards?\b/i);
    expect(entry!.metaTitle!.length, entry!.metaTitle).toBeLessThanOrEqual(60);
    expect(entry!.metaDescription!.length, entry!.metaDescription).toBeGreaterThanOrEqual(50);
    expect(entry!.metaDescription!.length, entry!.metaDescription).toBeLessThanOrEqual(160);
  });

  it('deep-links each page from the town hub helper', () => {
    for (const key of PAGES) {
      const dash = key.indexOf('-');
      const service = key.slice(0, dash);
      const city = key.slice(dash + 1);
      expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    }
  });

  it('does not spin one opening across the eight pages', () => {
    const openings = PAGES.map((key) => CONTENT[key]!.paragraphs[0].slice(0, 90));
    expect(new Set(openings).size).toBe(PAGES.length);
  });
});

describe('basement snippets lead with price', () => {
  /**
   * Basements are the site's strongest cluster by position: 38 queries, 7 in
   * the top 10 and 22 in the top 20, on 351 impressions and zero clicks. Each
   * page body already publishes a real range, so the snippet quotes it rather
   * than falling back to "Expert basement finishing services in X".
   */
  const basementKeys = Object.keys(CONTENT).filter((k) => k.startsWith('basements-'));

  it('has basement combos to check', () => {
    // Exactly 10 after Tier C retired four of the original 14, so this floor
    // now has ZERO margin: retiring one more basement page fails here. That is
    // deliberate — basements are the site's strongest cluster by position
    // (§1 of the altitude doc), so thinning them further should be a decision,
    // not something a cleanup notices after the fact.
    expect(basementKeys.length).toBeGreaterThanOrEqual(10);
  });

  it('leads Ashburn with the visit and keeps the permit fee in the body', () => {
    const entry = CONTENT['basements-ashburn-va']!;
    expect(entry.metaDescription).toMatch(/free site visit/i);
    expect(entry.metaDescription).not.toContain('$65');
    expect(entry.paragraphs.join(' ')).toContain('$65 minimum');
  });

  const priceSnippets = basementKeys.filter((key) => key !== 'basements-ashburn-va');
  it.each(priceSnippets)('%s quotes a dollar figure in its description', (key) => {
    const entry = CONTENT[key as keyof typeof CONTENT];
    expect(entry!.metaDescription, `${key} has no metaDescription override`).toBeTruthy();
    expect(entry!.metaDescription).toMatch(/\$[\d,]+/);
  });

  it.each(basementKeys)('%s keeps its description within snippet length', (key) => {
    // Google truncates around 160 characters; past that the price is lost.
    expect(CONTENT[key as keyof typeof CONTENT]!.metaDescription!.length).toBeLessThanOrEqual(165);
  });
});

describe('snippet overrides earn their place', () => {
  /**
   * An override that reproduces the fallback word for word costs a
   * maintenance burden and buys nothing — the page renders the same string
   * either way. Three WV basement combos shipped exactly that: a metaTitle
   * byte-identical to defaultComboTitle(). Truthiness checks pass on those,
   * so compare against the real template instead.
   */
  const overrides = Object.entries(CONTENT).flatMap(([key, entry]) => {
    const { service, city } = splitKey(key);
    const serviceTitle = SERVICES.find((s) => s.slug === service)?.title;
    const area = ALL_SERVICE_AREAS.find((a) => a.slug === city);
    return serviceTitle && area ? [{ key, entry: entry!, serviceTitle, area }] : [];
  });

  it('checks every published combo', () => {
    expect(overrides.length).toBe(Object.keys(CONTENT).length);
  });

  it.each(overrides.map((o) => o.key))('%s does not restate the default title', (key) => {
    const { entry, serviceTitle, area } = overrides.find((o) => o.key === key)!;
    if (entry.metaTitle === undefined) return;
    expect(
      entry.metaTitle,
      `${key} overrides metaTitle with the generic template — drop it or say something`
    ).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
  });

  it.each(overrides.map((o) => o.key))('%s does not restate the default description', (key) => {
    const { entry, serviceTitle, area } = overrides.find((o) => o.key === key)!;
    if (entry.metaDescription === undefined) return;
    expect(
      entry.metaDescription,
      `${key} overrides metaDescription with the generic template`
    ).not.toBe(defaultComboDescription(serviceTitle, formatAreaPlace(area)));
  });
});

describe('combo content shape', () => {
  it('gives every combo non-empty paragraphs', () => {
    for (const [key, entry] of Object.entries(CONTENT)) {
      expect(entry!.paragraphs.length, `${key} has no paragraphs`).toBeGreaterThan(0);
      for (const p of entry!.paragraphs) {
        expect(p.trim().length, `${key} has an empty paragraph`).toBeGreaterThan(0);
      }
    }
  });

  it('keeps any metaTitle override within the search-snippet budget', () => {
    for (const [key, entry] of Object.entries(CONTENT)) {
      if (entry!.metaTitle) {
        expect(entry!.metaTitle.length, `${key} metaTitle is too long`).toBeLessThanOrEqual(
          TITLE_MAX
        );
      }
    }
  });

  it('keeps any metaDescription override non-empty', () => {
    for (const [key, entry] of Object.entries(CONTENT)) {
      if (entry!.metaDescription !== undefined) {
        expect(entry!.metaDescription.trim().length, `${key} metaDescription is empty`)
          .toBeGreaterThan(0);
      }
    }
  });

  /**
   * A related-guide slug that does not resolve does NOT fail loudly at runtime.
   * `RelatedGuides` drops the unresolved slug and, with nothing left, falls
   * back to the three most recent posts — so a typo on a hiring page publishes
   * whatever was written last week, silently and forever. The route passes
   * `fallbackCount={0}` to blunt that, but the honest fix is for a bad slug to
   * never reach the route at all.
   *
   * This is the same check `services-data.test.ts` runs over its own
   * `relatedGuideSlugs`, against the same source of truth.
   */
  it('only links related guides that point at real blog posts', () => {
    for (const [key, entry] of Object.entries(CONTENT)) {
      for (const guideSlug of entry!.relatedGuideSlugs ?? []) {
        expect(
          BLOG_SLUGS.has(guideSlug),
          `${key} → unknown guide "${guideSlug}". The page would silently fall back to the three most recent posts.`
        ).toBe(true);
      }
    }
  });

  it('does not pair a combo with the same guide twice', () => {
    for (const [key, entry] of Object.entries(CONTENT)) {
      const slugs = entry!.relatedGuideSlugs ?? [];
      expect(new Set(slugs).size, `${key} lists a guide more than once`).toBe(slugs.length);
    }
  });
});

describe('Northern Virginia at region altitude', () => {
  /**
   * The altitude decision this whole change exists for. Keyword data pulled
   * 2026-09-18: "basement remodeling northern virginia" 110/mo, "basement
   * finishing northern virginia" 90, against every town-level basement term in
   * the same market below the reporting floor bar Alexandria (70) and McLean
   * (30). See docs/site-altitude-architecture-2026-09-18.md §1.5.
   */
  it('publishes the regional basement combo', () => {
    expect(Object.keys(CONTENT)).toContain('basements-northern-virginia');
  });

  /**
   * The load-bearing assertion, and the one most likely to be broken by good
   * intentions. "kitchen remodeling mclean va" is 260/mo and Vienna 140, so
   * kitchens and bathrooms stay at TOWN altitude in this market — one market,
   * two altitudes, decided per trade.
   *
   * Fanning the region out across the other trades would manufacture pages for
   * demand that does not exist at that altitude, which is the exact failure
   * the altitude doc accuses the original site build of. If a future keyword
   * pull shows regional volume for another trade, delete this test and cite
   * the pull — do not just add the key.
   */
  it('keeps the region to basements only', () => {
    const regionCombos = Object.keys(CONTENT).filter((k) => k.endsWith('-northern-virginia'));
    expect(regionCombos).toEqual(['basements-northern-virginia']);
  });

  /**
   * The towns are deliberately NOT consolidated into the region for the trades
   * where they carry their own demand. A consolidation that removed these
   * would be trading reported volume for a hub that has none yet.
   */
  it.each(['kitchens-mclean-va', 'kitchens-vienna-va', 'bathrooms-mclean-va'])(
    'keeps %s at town altitude',
    (key) => {
      expect(Object.keys(CONTENT)).toContain(key);
    }
  );

  /**
   * CLAUDE.md: basement snippets must quote a dollar figure the site already
   * publishes elsewhere, and prices must not be invented. A REGIONAL page is
   * where that rule is easiest to break — there is no single regional number,
   * so the temptation is to make one up. Every figure on the regional page has
   * to be an endpoint some other page already publishes.
   */
  it('quotes only dollar figures published elsewhere on the site', () => {
    const entry = CONTENT['basements-northern-virginia']!;
    const own = JSON.stringify(entry);
    const figures = [...new Set(own.match(/\$[\d,]+/g) ?? [])];
    expect(figures.length, 'the regional page quotes no figure at all').toBeGreaterThan(0);

    const elsewhere = Object.entries(CONTENT)
      .filter(([key]) => key !== 'basements-northern-virginia')
      .map(([, e]) => JSON.stringify(e))
      .join(' ');

    for (const figure of figures) {
      expect(
        elsewhere.includes(figure),
        `the regional page quotes ${figure}, which no other page publishes — either it is invented (CLAUDE.md forbids that) or the page that published it was removed`
      ).toBe(true);
    }
  });

  /**
   * The bug this altitude change had to fix before it could ship. Both
   * fallbacks interpolated `${city}, ${state}`, which reads "Northern
   * Virginia, VA". Pinned in both directions: unchanged for a locality, and
   * state-free for the region.
   */
  it('formats a region without appending its state', () => {
    const region = ALL_SERVICE_AREAS.find((a) => a.slug === 'northern-virginia')!;
    const town = ALL_SERVICE_AREAS.find((a) => a.slug === 'vienna-va')!;

    expect(defaultComboTitle('Basements', formatAreaPlace(region))).toBe(
      'Basements in Northern Virginia | Real Elite'
    );
    expect(defaultComboTitle('Basements', formatAreaPlace(town))).toBe(
      'Basements in Vienna, VA | Real Elite'
    );
    expect(defaultComboDescription('Basements', formatAreaPlace(region))).toContain(
      'services in Northern Virginia.'
    );
  });

  it('never says "Northern Virginia, VA" in a snippet override', () => {
    const entry = CONTENT['basements-northern-virginia']!;
    expect(entry.metaTitle).not.toContain('Northern Virginia, VA');
    expect(entry.metaDescription).not.toContain('Northern Virginia, VA');
  });
});

describe('serviceHrefForArea', () => {
  /**
   * An area page should send visitors — and its internal links — to its own
   * service+area page when one is published, not to the generic pillar.
   *
   * CityPageTemplate decided this with a hardcoded allowlist: four service
   * slugs crossed with ['winchester-va', 'frederick-md', 'leesburg-va',
   * 'ashburn-va']. Twenty areas have published service+area pages, so most of
   * them linked past their own local page. The tests below are written to fail
   * against that allowlist, not merely to restate the current implementation:
   * the completeness assertion is the one that catches it.
   */
  it('links to the published service+area page when one exists', () => {
    expect(serviceHrefForArea('basements', 'northern-virginia')).toBe(
      '/services/basements/northern-virginia'
    );
    expect(serviceHrefForArea('bathrooms', 'vienna-va')).toBe('/services/bathrooms/vienna-va');
  });

  it('falls back to the service pillar when no combo is published', () => {
    // No roofing content for Vienna, and none is planned — the NoVA markets
    // are positioned on interior remodels.
    expect(CONTENT).not.toHaveProperty('roofing-vienna-va');
    expect(serviceHrefForArea('roofing', 'vienna-va')).toBe('/services/roofing');
    expect(serviceHrefForArea('handyman', 'martinsburg-wv')).toBe('/services/handyman');
  });

  /**
   * Completeness OF THE HELPER, and the assertion the allowlist failed.
   *
   * Scoped deliberately in the name, because the first version was called
   * "deep-links every published combo and nothing else" — a claim about the
   * PAGE, which this cannot make. It calls the helper for every service, so it
   * says nothing about which call sites use it, and it passed while seven
   * published combos went unlinked: CityPageTemplate's ServiceCard renders
   * only the first six services and its overflow list hardcoded the pillar
   * path. Inwood's only published page, and siding on all three Loudoun pages,
   * were among them. Codex caught it.
   *
   * Page-level coverage is CityPageTemplate.links.test.tsx, which reads the
   * rendered anchors. This one stays because it pins the helper's own contract
   * cheaply, and because it is what fails if the allowlist ever comes back.
   */
  it('returns a deep link for exactly the combos published for an area', () => {
    for (const area of ALL_SERVICE_AREAS) {
      const published = Object.keys(CONTENT)
        .filter((k) => keyMatchesCity(k, area.slug))
        .map((k) => k.slice(0, k.length - area.slug.length - 1))
        .sort();

      // "Not the pillar" rather than "not `/services/<slug>`": paving's pillar
      // is `/paving`, so comparing against the interpolated shape counted it
      // as a deep link. servicePillarHref is the single definition of what the
      // fallback is, which is the point of having it.
      const deepLinked = SERVICES.map((s) => s.slug)
        .filter((slug) => serviceHrefForArea(slug, area.slug) !== servicePillarHref(slug))
        .sort();

      expect(deepLinked, `${area.slug} does not deep-link its published combos`).toEqual(
        published
      );
    }
  });

  /**
   * A deep link must never point at a combo the route did not build:
   * /services/[service]/[city] sets dynamicParams = false, so an unpublished
   * combo is a hard 404, and an area page advertising one would be linking to
   * its own 404 — the same failure #145 fixed for consolidated area rows.
   */
  it('never returns a path the combo route did not publish', () => {
    for (const area of ALL_SERVICE_AREAS) {
      for (const service of SERVICES) {
        const href = serviceHrefForArea(service.slug, area.slug);
        if (href === servicePillarHref(service.slug)) continue;
        expect(
          Object.keys(CONTENT),
          `${href} is linked but not published`
        ).toContain(`${service.slug}-${area.slug}`);
      }
    }
  });
});

describe('REA-2292 basement keywords and Winchester kitchen', () => {
  const COST_GUIDE = '/blog/basement-remodeling-cost-ashburn-leesburg-2026';
  const LUXURY_GUIDE = '/blog/luxury-basement-finishing-loudoun-northern-virginia-2026';

  it.each([
    ['leesburg-va', 'basement finishing leesburg va'],
    ['loudoun-county-va', 'basement finishing loudoun county'],
  ])('%s uses the exact keyword in title, H1, and meta', (city, keyword) => {
    const entry = CONTENT[`basements-${city}` as keyof typeof CONTENT];
    expect(entry?.h1?.toLowerCase()).toBe(keyword);
    expect(entry?.metaTitle?.toLowerCase()).toContain(keyword);
    expect(entry?.metaDescription?.toLowerCase()).toContain(keyword);
    expect(entry?.metaTitle?.length).toBeLessThanOrEqual(60);
    expect(entry?.metaDescription).toMatch(/\$[\d,]+/);
  });

  it.each(['leesburg-va', 'loudoun-county-va'])(
    '%s has cost, timeline, egress, and permit sections linked to both Loudoun basement guides',
    (city) => {
      const entry = CONTENT[`basements-${city}` as keyof typeof CONTENT];
      expect(entry?.sections?.map((section) => section.id)).toEqual([
        'cost',
        'timeline',
        'egress',
        'permit',
      ]);
      const hrefs = (entry?.sections ?? []).flatMap((section) =>
        (section.links ?? []).map((link) => link.href)
      );
      expect(hrefs).toContain(COST_GUIDE);
      expect(hrefs).toContain(LUXURY_GUIDE);
      if (city === 'loudoun-county-va') {
        expect(hrefs).toContain('https://www.loudoun.gov/1172/Finished-Basements');
        expect(hrefs).toContain('/investment#lower-levels');
      }
      expect(entry?.relatedGuideSlugs).toEqual(
        expect.arrayContaining([
          'basement-remodeling-cost-ashburn-leesburg-2026',
          'luxury-basement-finishing-loudoun-northern-virginia-2026',
        ])
      );
      expect(comboPublishesPricing('basements', city)).toBe(true);
    }
  );

  it('does not clone section copy between Leesburg and Loudoun County', () => {
    const leesburg = CONTENT['basements-leesburg-va']!;
    const loudoun = CONTENT['basements-loudoun-county-va']!;
    const leesburgSections = leesburg.sections!.map((section) => section.paragraphs.join('\n'));
    const loudounSections = loudoun.sections!.map((section) => section.paragraphs.join('\n'));
    expect(leesburgSections).not.toEqual(loudounSections);
    for (const paragraph of loudounSections) {
      expect(leesburgSections).not.toContain(paragraph);
    }
  });

  it('publishes the Winchester kitchen page on the existing combo route', () => {
    const entry = CONTENT['kitchens-winchester-va'];
    expect(entry?.h1?.toLowerCase()).toBe('kitchen remodel winchester va');
    expect(entry?.metaTitle?.toLowerCase()).toContain('kitchen remodel winchester va');
    expect(entry?.metaDescription?.toLowerCase()).toContain('kitchen remodel winchester va');
    expect(serviceHrefForArea('kitchens', 'winchester-va')).toBe(
      '/services/kitchens/winchester-va'
    );
    expect(CITY_DATA['winchester-va']?.marketEmphasis).toContain('kitchens');
    expect(entry?.paragraphs.join('\n')).not.toMatch(/maryland license|MHIC/i);
  });

  it('links both Loudoun basement guides back to both hiring pages', () => {
    for (const file of [
      'content/blog/basement-remodeling-cost-ashburn-leesburg-2026.md',
      'content/blog/luxury-basement-finishing-loudoun-northern-virginia-2026.md',
    ]) {
      const markdown = fs.readFileSync(nodePath.join(process.cwd(), file), 'utf8');
      expect(markdown, file).toContain('/services/basements/leesburg-va');
      expect(markdown, file).toContain('/services/basements/loudoun-county-va');
    }
  });
});

describe('comboPublishesPricing', () => {
  /**
   * Decides whether the generic SERVICE_DATA investment tiers may render
   * beside a combo's own copy. The tiers describe the Eastern Panhandle home
   * market: basements top out at "$90k – $140k+" while the Great Falls page
   * publishes $250,000–$350,000 as a TYPICAL build, and bathrooms top out at
   * "$45k – $75k+" against Great Falls' published $100,000–$200,000+. Both on
   * one page tells a $250,000 buyer two incompatible things.
   *
   * Codex found it on the regional basement page. It had already shipped on
   * thirty-seven premium combos.
   */
  it('is true for a premium page that quotes its own figures', () => {
    expect(comboPublishesPricing('basements', 'northern-virginia')).toBe(true);
    expect(comboPublishesPricing('basements', 'great-falls-va')).toBe(true);
    expect(comboPublishesPricing('bathrooms', 'great-falls-va')).toBe(true);
  });

  /**
   * Loudoun pages that publish only official permit fees, or no dollars at
   * all, must keep the generic tiers. A `$265` Typical Deck fee is not a job
   * range; treating it as one hid the investment block. A blanket premium
   * gate would have done the same — the reason this is not one.
   */
  it.each([
    ['roofing', 'leesburg-va'],
    ['roofing', 'ashburn-va'],
    ['decks', 'leesburg-va'],
    ['decks', 'brambleton-va'],
    ['decks', 'ashburn-va'],
    ['remodeling', 'leesburg-va'],
    ['remodeling', 'ashburn-va'],
    ['siding', 'leesburg-va'],
    ['siding', 'ashburn-va'],
  ])('is false for %s-%s, which publishes no figures of its own', (service, area) => {
    expect(CONTENT).toHaveProperty(`${service}-${area}`);
    expect(comboPublishesPricing(service, area)).toBe(false);
  });

  /**
   * Permit fees must not suppress the investment block. `comboPublishesPricing`
   * ignores figures at or under $25,000 so a Typical Deck / Typical Basement /
   * addition fee can live on the page. The test still fails if a premium page
   * trips the predicate on nothing larger than that floor — that would mean
   * the helper started counting incidental dollars as job pricing again.
   */
  it('never suppresses a premium investment block on an incidental figure', () => {
    const INCIDENTAL_CEILING = 25_000;
    const offenders: string[] = [];

    for (const [key, entry] of Object.entries(CONTENT)) {
      const area = ALL_SERVICE_AREAS.find((a) => key.endsWith(`-${a.slug}`));
      if (!area || area.market !== 'premium') continue;
      const service = key.slice(0, key.length - area.slug.length - 1);
      if (!comboPublishesPricing(service, area.slug)) continue;

      const figures = (JSON.stringify(entry).match(/\$[\d,]+/g) ?? []).map((f) =>
        Number(f.replace(/[$,]/g, ''))
      );
      const top = Math.max(...figures);
      if (top <= INCIDENTAL_CEILING) {
        offenders.push(`${key} suppresses its investment block on a top figure of only $${top}`);
      }
    }

    expect(offenders, offenders.join('; ')).toEqual([]);
  });

  it('is false for a combo that does not exist', () => {
    expect(comboPublishesPricing('roofing', 'nowhere-va')).toBe(false);
  });

  /**
   * Pinned so that adding a real job-range figure — which would silently drop
   * the investment block — shows up as a decision rather than a side effect.
   * Loudoun additions and Middleburg decks stay here because they publish
   * county fees, not project bands. kitchens-ashburn-va left this list on
   * purpose: its copy cites the HomeAdvisor kitchen ranges already published
   * on the kitchen cost guide ($41,559 and $65,000+), which are job figures,
   * not permit fees. Leesburg and Loudoun County basement pages left this
   * list when they quoted the existing cost-guide ranges.
   */
  it('leaves the premium combos that have no job-range figure on the generic tiers', () => {
    const relying = Object.keys(CONTENT).filter((key) => {
      const area = ALL_SERVICE_AREAS.find((a) => key.endsWith(`-${a.slug}`));
      if (!area || area.market !== 'premium') return false;
      const service = key.slice(0, key.length - area.slug.length - 1);
      return !comboPublishesPricing(service, area.slug);
    });
    expect(relying.sort()).toEqual(
      [
        'additions-ashburn-va',
        'additions-leesburg-va',
        'additions-loudoun-county-va',
        'additions-middleburg-va',
        'basements-ashburn-va',
        'bathrooms-ashburn-va',
        'bathrooms-berryville-va',
        'bathrooms-hamilton-va',
        'bathrooms-lansdowne-va',
        'bathrooms-leesburg-va',
        'bathrooms-loudoun-county-va',
        'bathrooms-marshall-va',
        'bathrooms-purcellville-va',
        'bathrooms-the-plains-va',
        'bathrooms-upperville-va',
        'bathrooms-warrenton-va',
        'bathrooms-waterford-va',
        'bathrooms-arlington-va',
        'bathrooms-bethesda-md',
        'bathrooms-cabin-john-md',
        'bathrooms-catharpin-va',
        'bathrooms-chevy-chase-md',
        'bathrooms-garrett-park-md',
        'bathrooms-potomac-md',
        'bathrooms-west-friendship-md',
        'bathrooms-brookeville-md',
        'bathrooms-broad-run-va',
        'bathrooms-clarksville-md',
        'bathrooms-dickerson-md',
        'bathrooms-fairfax-va',
        'bathrooms-glenwood-md',
        'bathrooms-kensington-md',
        'bathrooms-woodbine-md',
        'bathrooms-ashton-md',
        'bathrooms-barnesville-md',
        'bathrooms-delaplane-va',
        'bathrooms-ellicott-city-md',
        'bathrooms-laytonsville-md',
        'bathrooms-marriottsville-md',
        'bathrooms-north-potomac-md',
        'bathrooms-olney-md',
        'bathrooms-clifton-va',
        'bathrooms-dunn-loring-va',
        'bathrooms-fairfax-station-va',
        'bathrooms-falls-church-va',
        'bathrooms-fort-hunt-va',
        'bathrooms-oakton-va',
        'bathrooms-annandale-va',
        'bathrooms-rockville-md',
        'bathrooms-derwood-md',
        'bathrooms-colesville-md',
        'bathrooms-takoma-park-md',
        'bathrooms-columbia-md',
        'bathrooms-springfield-va',
        'decks-ashburn-va',
        'decks-brambleton-va',
        'decks-leesburg-va',
        'decks-middleburg-va',
        'kitchens-leesburg-va',
        'kitchens-loudoun-county-va',
        'kitchens-middleburg-va',
        'outdoor-living-ashburn-va',
        'outdoor-living-leesburg-va',
        'outdoor-living-loudoun-county-va',
        'outdoor-living-middleburg-va',
        'outdoor-living-purcellville-va',
        'outdoor-living-waterford-va',
        'remodeling-ashburn-va',
        'remodeling-leesburg-va',
        'remodeling-loudoun-county-va',
        'roofing-ashburn-va',
        'roofing-leesburg-va',
        'roofing-loudoun-county-va',
        'siding-ashburn-va',
        'siding-leesburg-va',
        'siding-loudoun-county-va',
        'stairs-loudoun-county-va',
        'additions-clifton-va',
        'additions-dunn-loring-va',
        'additions-fairfax-station-va',
        'additions-fort-hunt-va',
        'additions-oakton-va',
        'decks-clifton-va',
        'decks-dunn-loring-va',
        'decks-fairfax-station-va',
        'decks-fort-hunt-va',
        'decks-oakton-va',
        'outdoor-living-clifton-va',
        'outdoor-living-dunn-loring-va',
        'outdoor-living-fairfax-station-va',
        'outdoor-living-fort-hunt-va',
        'outdoor-living-oakton-va',
        'bathrooms-silver-spring-md',
        'bathrooms-aspen-hill-md',
        'bathrooms-bluemont-va',
        'bathrooms-myersville-md',
        'additions-mclean-va',
        'additions-great-falls-va',
        'additions-potomac-md',
        'additions-bethesda-md',
        'decks-mclean-va',
        'decks-great-falls-va',
        'decks-potomac-md',
        'decks-bethesda-md',
        'outdoor-living-mclean-va',
        'outdoor-living-great-falls-va',
        'outdoor-living-potomac-md',
        'outdoor-living-bethesda-md',
        'additions-vienna-va',
        'decks-vienna-va',
        'outdoor-living-vienna-va',
        'additions-chevy-chase-md',
        'decks-chevy-chase-md',
        'outdoor-living-chevy-chase-md',
        'additions-arlington-va',
        'decks-arlington-va',
        'outdoor-living-arlington-va',
        'additions-falls-church-va',
        'decks-falls-church-va',
        'outdoor-living-falls-church-va',
        'additions-clarksville-md',
        'decks-clarksville-md',
        'outdoor-living-clarksville-md',
        'additions-ellicott-city-md',
        'decks-ellicott-city-md',
        'outdoor-living-ellicott-city-md',
        'additions-north-potomac-md',
        'decks-north-potomac-md',
        'outdoor-living-north-potomac-md',
        'additions-warrenton-va',
        'decks-warrenton-va',
        'outdoor-living-warrenton-va',
        'additions-purcellville-va',
        'decks-purcellville-va',
        // Round 17 pages with no job-range dollar. Census medians over $25,000
        // stay off this list because they suppress the generic tiers.
        'additions-alexandria-va',
        'decks-cabin-john-md',
        'decks-garrett-park-md',
        'decks-west-friendship-md',
        // Round 18 pages with no job-range dollar above $25,000.
        'decks-ashton-md',
        'decks-glenwood-md',
        'decks-olney-md',
        'outdoor-living-alexandria-va',
        'outdoor-living-olney-md',
        // Round 19 pages whose copy has no dollar figure above $25,000.
        'additions-woodbine-md',
        'decks-reston-va',
        'outdoor-living-reston-va',
        'outdoor-living-woodbine-md',
        // Round 20 premium pages with no job-range dollar above $25,000.
        // Laytonsville's $1,500 figure is a permit threshold, under the floor.
        'additions-kensington-md',
        'additions-laytonsville-md',
        'additions-round-hill-va',
        'decks-brookeville-md',
        'decks-haymarket-va',
        'decks-lovettsville-va',
        'decks-myersville-md',
        'decks-rockville-md',
        'outdoor-living-aldie-va',
        // SEO round 13 pages with no job-range dollar.
        'additions-annandale-va',
        'additions-haymarket-va',
        'additions-springfield-va',
        'additions-upperville-va',
        'decks-columbia-md',
        'decks-springfield-va',
        'decks-the-plains-va',
        'kitchens-aldie-va',
        'outdoor-living-annandale-va',
        'outdoor-living-kensington-md',
        // Round 15 Highland and Dayton pages with no job-range dollar.
        'kitchens-highland-md',
        'bathrooms-highland-md',
        'kitchens-dayton-md',
        'bathrooms-dayton-md',
      ].sort()
    );
  });
});

describe('unconfirmedClaimIdsInCombo', () => {
  /**
   * Feeds the combo template's per-bullet trust gate: a bullet renders only
   * when the page's own copy already makes every claim it would introduce.
   *
   * Two earlier predicates were refuted on review. `market === 'premium'`
   * alone ignored that 36 of 47 premium combos already publish these promises
   * in their own paragraphs. Replacing it with "makes ANY unconfirmed claim"
   * then let a page carrying only `active-work-timeline` be handed all four
   * bullets — which defeated the new-page boundary the gate exists for.
   */
  it('is empty for the regional page, whose copy was written clean', () => {
    expect(unconfirmedClaimIdsInCombo('basements', 'northern-virginia')).toEqual([]);
  });

  it('keeps previously claim-bearing pages clear after REA-55', () => {
    expect(unconfirmedClaimIdsInCombo('bathrooms', 'mclean-va')).toEqual([]);
    expect(unconfirmedClaimIdsInCombo('basements', 'great-falls-va')).toEqual([]);
  });

  it('is empty for a premium page whose own copy makes none', () => {
    expect(unconfirmedClaimIdsInCombo('decks', 'ashburn-va')).toEqual([]);
    expect(unconfirmedClaimIdsInCombo('roofing', 'leesburg-va')).toEqual([]);
  });

  it('is empty for a combo that does not exist', () => {
    expect(unconfirmedClaimIdsInCombo('roofing', 'nowhere-va')).toEqual([]);
  });

  /**
   * How many premium pages the trust-bullet rule bites on, pinned.
   *
   * I told the reviewer on #147 that this split was "pinned by count" — and it
   * was not: the pin was dropped in the same commit that said so, when the
   * predicate changed from a boolean to an id list. Tier C then moved it from
   * 36/11 to 26/11 with nothing failing. Restored, because the count IS the
   * site's published-claim footprint and the register exists to track it.
   *
   * 26 premium combos publish an unconfirmed claim in their own copy; 11 do
   * not. It was 36/11 before Tier C retired ten pages — a reduction of ten
   * pages carrying these promises, which is the direction that matters.
   *
   * Correctness does not rest on this number: `trust-bullets.test.ts` asserts
   * per claim that no page is handed one its copy does not make. This is the
   * visible measure, so a copy edit or a retirement that changes the footprint
   * surfaces as a decision rather than a side effect. Round 13 added 12
   * additions, decks, and outdoor-living pages with no registered claim,
   * moving the clean count from 227 to 239. Round 14 added 14 more clean pages.
   */
  it('publishes no registered unconfirmed claims on premium combos', () => {
    let carrying = 0;
    let clean = 0;
    for (const key of Object.keys(CONTENT)) {
      const area = ALL_SERVICE_AREAS.find((a) => key.endsWith(`-${a.slug}`));
      if (!area || area.market !== 'premium') continue;
      const service = key.slice(0, key.length - area.slug.length - 1);
      if (unconfirmedClaimIdsInCombo(service, area.slug).length > 0) carrying += 1;
      else clean += 1;
    }
    // 0/267 premium service combos: 239 after round 13, plus 14 round 14
    // and three Fort Hunt pages in round 15. All clean.
    // Round 17 adds 11 clean pages for Cabin John, Garrett Park, West Friendship, and Alexandria.
    // Round 18 adds 11 clean pages for Glenwood, Ashton, Olney, Reston, and Alexandria outdoor living.
    // Round 19 adds 12 clean pages for Reston decks and outdoor living, eight ranked gaps, and Woodbine.
    // Round 20 adds 9 clean premium pages. Mount Airy, Frederick, and Brunswick are home-market.
    // SEO round 13 adds 10 clean premium pages.
    // Round 15 leftover adds 4 clean pages: Highland and Dayton kitchens and bathrooms.
    // Middleburg bathrooms and basements, and Burke basements, stay retired.
    // Martinsburg and Charles Town are home-market and are not in this count.
    expect({ carrying, clean }).toEqual({ carrying: 0, clean: 313 });
  });

  /**
   * The exact case Codex used to refute the any-claim predicate. This page's
   * copy carries `active-work-timeline` and NONE of the four the trust bullets
   * publish, so a predicate that only asked "any claim?" would have handed it
   * all four.
   */
  it('does not report the trust bullets\u2019 claims for a page carrying only an unrelated one', () => {
    const ids = unconfirmedClaimIdsInCombo('bathrooms', 'ashburn-va');
    expect(ids).toEqual([]);
    for (const id of [
      'named-project-lead',
      'daily-updates',
      'clean-job-site',
      'written-workmanship-warranty',
    ]) {
      expect(ids, `${id} should not be reported for bathrooms-ashburn-va`).not.toContain(id);
    }
  });
});

describe('Tier C retired combos', () => {
  /**
   * Ten service+area pages retired 2026-09-18 (§3.3 of the altitude doc): zero
   * mobile impressions in six months AND no Ads row in any trade.
   *
   * The combo route builds generateStaticParams from CONTENT keys and sets
   * dynamicParams = false, so a key removed from CONTENT is a HARD 404 unless
   * next.config.ts redirects it. These tests are what stop a retirement
   * shipping half-done.
   */
  /**
   * Hagerstown's five service+city combos stay retired. The area page is
   * published (REA-2283). These combos share RETIRED_COMBOS and land on that
   * area page, so they are split out of the Tier C destination checks.
   */
  const HAGERSTOWN_COMBOS = [
    'bathrooms-hagerstown-md',
    'decks-hagerstown-md',
    'remodeling-hagerstown-md',
    'roofing-hagerstown-md',
    'siding-hagerstown-md',
  ];
  const isHagerstown = (key: string) => key.endsWith('-hagerstown-md');

  it('retires the remaining Tier C combos plus the five Hagerstown ones', () => {
    expect(Object.keys(RETIRED_COMBOS).sort()).toEqual(
      [
        ...HAGERSTOWN_COMBOS,
        'basements-burke-va',
        'basements-middleburg-va',
        'bathrooms-middleburg-va',
      ].sort()
    );
  });

  /**
   * A page cannot be both published and retired. If it is, CONTENT wins (the
   * route builds it) and the 301 never fires, so the retirement is a no-op
   * that looks done.
   */
  it('publishes nothing it has retired', () => {
    for (const key of Object.keys(RETIRED_COMBOS)) {
      expect(CONTENT, `${key} is retired but still published in CONTENT`).not.toHaveProperty(key);
    }
  });

  /**
   * McLean was in an earlier draft of this list and was withdrawn: Ads rows in
   * all three trades (basements 30/mo, kitchens 260, bathrooms 140). Pinned
   * because re-adding it would delete pages for reported demand, which is the
   * error the altitude doc exists to stop repeating.
   */
  it.each(['basements-mclean-va', 'kitchens-mclean-va', 'bathrooms-mclean-va'])(
    'keeps %s — McLean was withdrawn from Tier C',
    (key) => {
      expect(RETIRED_COMBOS).not.toHaveProperty(key);
      expect(Object.keys(CONTENT)).toContain(key);
    }
  );

  /**
   * Burke keeps its kitchen and bathroom combos (10/mo apiece — tiny, but
   * reported) and lost only its basement page.
   */
  it('retires only the basement page in Burke', () => {
    expect(RETIRED_COMBOS).toHaveProperty('basements-burke-va');
    expect(Object.keys(CONTENT)).toContain('kitchens-burke-va');
    expect(Object.keys(CONTENT)).toContain('bathrooms-burke-va');
  });

  /**
   * The destination rule: the most specific SURVIVING page that still serves
   * the query. Basements keep the trade and widen the place to the region;
   * kitchens and bathrooms have no regional page by design, so they keep the
   * place and drop to the area page.
   */
  it('sends basements to the regional page and the rest to the area page', () => {
    for (const [key, destination] of Object.entries(RETIRED_COMBOS)) {
      if (isHagerstown(key)) continue;
      if (key.startsWith('basements-')) {
        expect(destination, `${key} should keep its trade`).toBe(
          '/services/basements/northern-virginia'
        );
      } else {
        const area = key.slice(key.indexOf('-') + 1);
        expect(destination, `${key} should keep its place`).toBe(`/service-areas/${area}`);
      }
    }
  });

  /**
   * The redirect assertion, carrying the conditions the AREA-level version in
   * constants.test.ts took nine rounds of review to arrive at. Read its
   * docblock before changing this one; the holes it closed were, in order:
   * proxy-not-invariant, Map-vs-ordered-list, literal-vs-dynamic matching,
   * hand-written types hiding has/missing, self-redirects, query-string
   * bypass, non-resolving targets, and protocol-relative origins.
   *
   * It proves a named sufficient condition rather than predicting Next's
   * router:
   *
   *   (a) no redirect has a dynamic source that could overlap `/services/`,
   *   (b) exactly one rule's source is the retired combo's literal path, with
   *       the declared destination and `permanent: true`,
   *   (c) that rule is unconditional — no `has`, no `missing`, and
   *   (d) the destination resolves to a page that exists: same-origin, not
   *       itself, and either an active area page or a published combo.
   *
   * Given (a), literal matching is Next's behaviour for these paths; given
   * (c) the rule always fires; so (b) and (d) decide the outcome.
   */
  it('redirects every retired combo to a page that exists', async () => {
    const { default: nextConfig } = await import('../../next.config');
    // Typed from the config's own signature, never by hand: a hand-written
    // shape is what hid the has/missing hole in the area-level version.
    const redirects = await nextConfig.redirects!();
    const retired = Object.entries(RETIRED_COMBOS);

    // (a) Nothing dynamic may overlap /services/.
    if (retired.length > 0) {
      const DYNAMIC = /[:*(]/;
      for (const rule of redirects.filter((r) => DYNAMIC.test(r.source))) {
        const staticPrefix = rule.source.split(DYNAMIC)[0];
        const couldOverlap =
          '/services/'.startsWith(staticPrefix) || staticPrefix.startsWith('/services/');
        expect(
          couldOverlap,
          `redirect "${rule.source}" is dynamic and could match paths under /services/, so it may preempt a retirement redirect. This test cannot predict which rule Next picks once that is true — make the overlapping rule specific, or order it after these and narrow this check`
        ).toBe(false);
      }
    }

    const BASE = 'https://www.realelitecontracting.com';
    const activeAreaSlugs = new Set(ALL_SERVICE_AREAS.map((a) => a.slug));
    const publishedCombos = new Set(Object.keys(CONTENT));

    for (const [key, declared] of retired) {
      const { service, city } = splitComboKey(key);
      const source = `/services/${service}/${city}`;

      // (b) Exactly one literal rule, declared destination, 301.
      const matching = redirects.filter((r) => r.source === source);
      expect(
        matching.length,
        `${key} is retired but next.config.ts has no redirect from ${source}, so that URL is a hard 404 (dynamicParams = false)`
      ).toBeGreaterThan(0);
      expect(
        matching.length,
        `${source} has ${matching.length} redirect rules. Next uses the first match, so a stale duplicate would silently win — remove the extras`
      ).toBe(1);

      const configured = matching[0];
      expect(
        configured.destination,
        `${source} redirects to "${configured.destination}" but RETIRED_COMBOS declares "${declared}" — one of the two is wrong`
      ).toBe(declared);
      // Permanent, not temporary. Next emits 308 for `permanent: true`, not
      // 301; Google treats both as permanent for canonicalisation, so the
      // destination inherits the retired page's signals either way.
      expect(
        configured.permanent,
        `${source} is a temporary redirect; a retired page should redirect permanently so the destination inherits its ranking signals`
      ).toBe(true);

      // (c) Unconditional, or every non-matching request 404s on the dead route.
      expect(
        configured.has,
        `${source} redirects only when its \`has\` conditions match; every other request 404s on the retired route`
      ).toBeUndefined();
      expect(
        configured.missing,
        `${source} redirects only when its \`missing\` conditions match; every other request 404s on the retired route`
      ).toBeUndefined();

      // (d) The destination resolves. Parse once and check the origin BEFORE
      // trusting the pathname: '//other.example/x' passes a leading-slash test
      // and resolves to a local-looking pathname while sending visitors
      // off-site. That was finding 9 on the area-level version.
      expect(
        declared.startsWith('/'),
        `${key} redirects to "${declared}", which is not a site-relative path`
      ).toBe(true);
      const url = new URL(declared, BASE);
      expect(
        url.origin,
        `${key} redirects off-site to ${url.host} — "${declared}" is not same-origin`
      ).toBe(BASE);

      const path = url.pathname.replace(/\/$/, '');
      expect(path, `${key} redirects to itself, which is an infinite redirect`).not.toBe(source);

      // Either an active area page or a published combo. Anything else — a
      // typo, a removed route, another retired combo — is a link to a 404.
      const areaMatch = /^\/service-areas\/([a-z0-9-]+)$/.exec(path);
      const comboMatch = /^\/services\/([a-z0-9-]+)\/([a-z0-9-]+)$/.exec(path);
      const pillarMatch = /^\/services\/([a-z0-9-]+)$/.exec(path);

      if (areaMatch) {
        expect(
          activeAreaSlugs.has(areaMatch[1]),
          `${key} redirects to ${path}, but "${areaMatch[1]}" is not an active service area, so the destination 404s`
        ).toBe(true);
      } else if (comboMatch) {
        const targetKey = `${comboMatch[1]}-${comboMatch[2]}`;
        expect(
          publishedCombos.has(targetKey),
          `${key} redirects to ${path}, but "${targetKey}" is not published in CONTENT, so the destination 404s`
        ).toBe(true);
      } else if (pillarMatch) {
        // A service pillar is a static route, so it exists iff its page file does.
        const pillarPage = nodePath.join(process.cwd(), 'src/app/services', pillarMatch[1], 'page.tsx');
        expect(
          fs.existsSync(pillarPage),
          `${key} redirects to ${path}, but src/app/services/${pillarMatch[1]}/page.tsx does not exist, so the destination 404s`
        ).toBe(true);
      } else {
        throw new Error(
          `${key} redirects to ${path}, which is neither an area page, a service+area page, nor a service pillar. Those are the two shapes this test can prove resolve. If another destination is genuinely needed, extend this check to prove THAT route exists — do not widen the pattern and lose the guarantee.`
        );
      }
    }
  });

  /**
   * The area pages the kitchen and bathroom redirects land on are Tier D —
   * kept deliberately, not retired. Clifton's holds 48 impressions at position
   * 15.2. If one were ever consolidated, these 301s would chain into another
   * 301 or a 404, which (d) above cannot see because it only checks the
   * immediate destination.
   */
  it.each(['middleburg-va', 'burke-va'])(
    'keeps the %s area page, which a remaining retirement redirect can depend on',
    (slug) => {
      const area = ALL_SERVICE_AREAS.find((a) => a.slug === slug);
      expect(area, `${slug} is a redirect destination but is no longer an active area`).toBeDefined();
      expect(area!.status).toBe('active');
    }
  );
});

describe('REA-2342 Purcellville and Lansdowne pages', () => {
  const PAGES = [
    ['kitchens', 'purcellville-va', 'Kitchen Remodeling in Purcellville, VA'],
    ['bathrooms', 'purcellville-va', 'Bathroom Remodeling in Purcellville, VA'],
    ['basements', 'purcellville-va', 'Basement Finishing in Purcellville, VA'],
    ['kitchens', 'lansdowne-va', 'Kitchen Remodeling in Lansdowne, VA'],
    ['bathrooms', 'lansdowne-va', 'Bathroom Remodeling in Lansdowne, VA'],
    ['basements', 'lansdowne-va', 'Basement Finishing in Lansdowne, VA'],
  ] as const;

  it.each(PAGES)('%s-%s uses the exact H1 and a FAQ', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.join('\n')).not.toMatch(/hiring page|maryland license|MHIC/i);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
  });

  it('does not publish Brambleton kitchen, bath, or basement pages', () => {
    expect(CONTENT).not.toHaveProperty('kitchens-brambleton-va');
    expect(CONTENT).not.toHaveProperty('bathrooms-brambleton-va');
    expect(CONTENT).not.toHaveProperty('basements-brambleton-va');
  });

  it('keeps Middleburg bath and basement combos retired', () => {
    expect(CONTENT).toHaveProperty('kitchens-middleburg-va');
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-middleburg-va');
    expect(RETIRED_COMBOS).not.toHaveProperty('kitchens-middleburg-va');
    expect(RETIRED_COMBOS['bathrooms-middleburg-va']).toBe('/service-areas/middleburg-va');
    expect(RETIRED_COMBOS['basements-middleburg-va']).toBe(
      '/services/basements/northern-virginia'
    );
  });

  it('publishes the Middleburg kitchen with the exact keyword', () => {
    const entry = CONTENT['kitchens-middleburg-va'];
    expect(entry?.h1).toBe('Kitchen Remodel Middleburg VA');
    expect(entry?.metaTitle).toBe('Kitchen Remodel Middleburg VA | Real Elite');
    expect(entry?.metaDescription?.toLowerCase()).toContain('kitchen remodel middleburg va');
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(3);
    expect(entry?.relatedGuideSlugs).toContain('loudoun-county-permits-hoa-guide-2026');
    expect(serviceHrefForArea('kitchens', 'middleburg-va')).toBe(
      '/services/kitchens/middleburg-va'
    );
    const body = [...(entry?.paragraphs ?? []), ...(entry?.faqs ?? []).map((faq) => faq.answer)].join(
      '\n'
    );
    expect(body).toMatch(/Route 50/);
    expect(body).toMatch(/Zoning Location Permit/);
    expect(body).toMatch(/Certificate of Appropriateness/);
    expect(body).toMatch(/Atoka/);
    expect(body).toMatch(/Foxcroft/);
    expect(body).toMatch(/Goose Creek/);
    expect(body).toMatch(/well and septic/i);
    expect(body).not.toMatch(/\$[\d,]+/);
    expect(body).not.toMatch(/WV062432|2705198604|MHIC|maryland license/i);
  });

  it('links the permits guide back to published combo pages only', () => {
    const markdown = fs.readFileSync(
      nodePath.join(process.cwd(), 'content/blog/loudoun-county-permits-hoa-guide-2026.md'),
      'utf8'
    );
    for (const href of [
      '/services/kitchens/purcellville-va',
      '/services/bathrooms/purcellville-va',
      '/services/basements/purcellville-va',
      '/services/kitchens/lansdowne-va',
      '/services/bathrooms/lansdowne-va',
      '/services/basements/lansdowne-va',
      '/services/kitchens/middleburg-va',
    ]) {
      expect(markdown, href).toContain(href);
    }
    expect(markdown).not.toContain('/services/kitchens/brambleton-va');
    expect(markdown).not.toContain('/services/bathrooms/brambleton-va');
    expect(markdown).not.toContain('/services/basements/brambleton-va');
  });

  it('does not clone the six new openings', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 80)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
  });

  it('links both Loudoun basement guides to Purcellville and Lansdowne', () => {
    for (const file of [
      'content/blog/basement-remodeling-cost-ashburn-leesburg-2026.md',
      'content/blog/luxury-basement-finishing-loudoun-northern-virginia-2026.md',
    ]) {
      const markdown = fs.readFileSync(nodePath.join(process.cwd(), file), 'utf8');
      expect(markdown, file).toContain('/services/basements/purcellville-va');
      expect(markdown, file).toContain('/services/basements/lansdowne-va');
    }
  });

  it('gives the rewritten Fairfax basement pages their own FAQ', () => {
    for (const city of ['mclean-va', 'vienna-va', 'great-falls-va']) {
      const entry = CONTENT[`basements-${city}` as keyof typeof CONTENT];
      expect(entry?.faqs?.length, city).toBeGreaterThanOrEqual(3);
      expect(entry?.h1).toBe(
        `Basement Finishing in ${
          city === 'mclean-va' ? 'McLean' : city === 'vienna-va' ? 'Vienna' : 'Great Falls'
        }, VA`
      );
    }
    expect(CONTENT['kitchens-vienna-va']?.faqs?.length).toBeGreaterThanOrEqual(3);
    expect(CONTENT['kitchens-mclean-va']?.faqs).toBeUndefined();
    expect(CONTENT['bathrooms-great-falls-va']?.faqs).toBeUndefined();
  });
});

describe('REA-2358 close-in established towns', () => {
  const PAGES = [
    ['kitchens', 'waterford-va', 'Kitchen Remodeling in Waterford, VA'],
    ['bathrooms', 'waterford-va', 'Bathroom Remodeling in Waterford, VA'],
    ['basements', 'waterford-va', 'Basement Finishing in Waterford, VA'],
    ['kitchens', 'hamilton-va', 'Kitchen Remodeling in Hamilton, VA'],
    ['bathrooms', 'hamilton-va', 'Bathroom Remodeling in Hamilton, VA'],
    ['basements', 'hamilton-va', 'Basement Finishing in Hamilton, VA'],
    ['kitchens', 'berryville-va', 'Kitchen Remodeling in Berryville, VA'],
    ['bathrooms', 'berryville-va', 'Bathroom Remodeling in Berryville, VA'],
    ['basements', 'berryville-va', 'Basement Finishing in Berryville, VA'],
    ['kitchens', 'shepherdstown-wv', 'Kitchen Remodeling in Shepherdstown, WV'],
    ['bathrooms', 'shepherdstown-wv', 'Bathroom Remodeling in Shepherdstown, WV'],
    ['basements', 'shepherdstown-wv', 'Basement Finishing in Shepherdstown, WV'],
    ['kitchens', 'the-plains-va', 'Kitchen Remodeling in The Plains, VA'],
    ['bathrooms', 'the-plains-va', 'Bathroom Remodeling in The Plains, VA'],
    ['basements', 'the-plains-va', 'Basement Finishing in The Plains, VA'],
    ['kitchens', 'upperville-va', 'Kitchen Remodeling in Upperville, VA'],
    ['bathrooms', 'upperville-va', 'Bathroom Remodeling in Upperville, VA'],
    ['basements', 'upperville-va', 'Basement Finishing in Upperville, VA'],
    ['kitchens', 'marshall-va', 'Kitchen Remodeling in Marshall, VA'],
    ['bathrooms', 'marshall-va', 'Bathroom Remodeling in Marshall, VA'],
    ['basements', 'marshall-va', 'Basement Finishing in Marshall, VA'],
    ['kitchens', 'warrenton-va', 'Kitchen Remodeling in Warrenton, VA'],
    ['bathrooms', 'warrenton-va', 'Bathroom Remodeling in Warrenton, VA'],
    ['basements', 'warrenton-va', 'Basement Finishing in Warrenton, VA'],
  ] as const;

  it.each(PAGES)('%s-%s uses the exact H1 and a FAQ', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.join('\n')).not.toMatch(/this page|maryland license|MHIC|veteran-owned/i);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
  });

  it('does not clone the 24 openings', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
  });

  it('keeps Brambleton kitchen, bath, and basement pages unpublished', () => {
    expect(CONTENT).not.toHaveProperty('kitchens-brambleton-va');
    expect(CONTENT).not.toHaveProperty('bathrooms-brambleton-va');
    expect(CONTENT).not.toHaveProperty('basements-brambleton-va');
  });

  it('names the county or town permit office on every new basement page', () => {
    const offices: Record<string, RegExp> = {
      'waterford-va': /LandMARC/,
      'hamilton-va': /Town of Hamilton|town zoning/i,
      'berryville-va': /Clarke County Building Department/,
      'shepherdstown-wv': /104 North King Street/,
      'the-plains-va': /16 Courthouse Square/,
      'upperville-va': /16 Courthouse Square/,
      'marshall-va': /16 Courthouse Square/,
      'warrenton-va': /347-1101/,
    };
    for (const [city, pattern] of Object.entries(offices)) {
      const entry = CONTENT[`basements-${city}` as keyof typeof CONTENT];
      const text = [
        ...(entry?.paragraphs ?? []),
        ...(entry?.faqs ?? []).map((faq) => faq.answer),
      ].join('\n');
      expect(text, city).toMatch(pattern);
    }
  });
});

describe('outdoor living and stairs combos stay off Brambleton', () => {
  it('never names Brambleton or links a Brambleton guide', () => {
    const hits = Object.entries(CONTENT)
      .filter(([key]) => key.startsWith('outdoor-living-') || key.startsWith('stairs-'))
      .filter(([, entry]) => /brambleton/i.test(JSON.stringify(entry)))
      .map(([key]) => key);
    expect(hits).toEqual([]);
  });
});

describe('customer copy never reads like an editor note', () => {
  function renderedCopy(entry: (typeof CONTENT)[keyof typeof CONTENT]) {
    if (!entry) return [];
    return [
      entry.h1,
      entry.metaTitle,
      entry.metaDescription,
      ...entry.paragraphs,
      ...(entry.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ...(entry.notes ?? []).flatMap((note) => [note.heading, note.body, note.linkLabel]),
      ...(entry.sections ?? []).flatMap((section) => [
        section.title,
        ...section.paragraphs,
        ...(section.links ?? []).map((link) => link.label),
      ]),
    ].filter((text): text is string => typeof text === 'string');
  }

  it('fails when rendered copy pairs "this page" with publish, quote, uses, or does not', () => {
    const verb = /publish|quote|uses|does not/i;
    const hits: string[] = [];
    for (const [key, entry] of Object.entries(CONTENT)) {
      for (const text of renderedCopy(entry)) {
        if (/this page/i.test(text) && verb.test(text)) hits.push(`${key}: ${text}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('fails on gallery-tagging or estimate-line notes in rendered copy', () => {
    const leak = /tagged to|so none is shown|in the gallery|stays separate on the estimate/i;
    const hits: string[] = [];
    for (const [key, entry] of Object.entries(CONTENT)) {
      for (const text of renderedCopy(entry)) {
        if (leak.test(text)) hits.push(`${key}: ${text}`);
      }
    }
    expect(hits).toEqual([]);
  });
});

describe('REA-2371 outdoor living and stairs combos', () => {
  const PAGES = [
    ['outdoor-living', 'loudoun-county-va', 'Outdoor Living Loudoun County VA'],
    ['outdoor-living', 'leesburg-va', 'Outdoor Living Leesburg VA'],
    ['outdoor-living', 'ashburn-va', 'Outdoor Living Ashburn VA'],
    ['outdoor-living', 'purcellville-va', 'Outdoor Living Purcellville VA'],
    ['outdoor-living', 'middleburg-va', 'Screened Porch & Outdoor Living Middleburg VA'],
    ['outdoor-living', 'waterford-va', 'Outdoor Living Waterford VA'],
    ['outdoor-living', 'martinsburg-wv', 'Outdoor Living Martinsburg WV'],
    ['outdoor-living', 'charles-town-wv', 'Outdoor Living Charles Town WV'],
    ['stairs', 'loudoun-county-va', 'Stair Remodeling Loudoun County VA'],
    ['stairs', 'martinsburg-wv', 'Stair Remodeling Martinsburg WV'],
  ] as const;

  it.each(PAGES)('%s-%s publishes the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaTitle).toContain(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(entry?.relatedGuideSlugs?.length).toBeGreaterThan(0);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const { service: parsedService, city: parsedCity } = splitComboKey(`${service}-${city}`);
    expect(parsedService).toBe(service);
    expect(parsedCity).toBe(city);
  });

  it('does not publish outdoor living or stairs for any other town, including Brambleton', () => {
    const allowed = new Set([
      ...PAGES.map(([service, city]) => `${service}-${city}`),
      'outdoor-living-dunn-loring-va',
      'outdoor-living-fairfax-station-va',
      'outdoor-living-oakton-va',
      'outdoor-living-clifton-va',
      'outdoor-living-mclean-va',
      'outdoor-living-great-falls-va',
      'outdoor-living-potomac-md',
      'outdoor-living-bethesda-md',
      'outdoor-living-vienna-va',
      'outdoor-living-chevy-chase-md',
      'outdoor-living-arlington-va',
      'outdoor-living-falls-church-va',
      'outdoor-living-fort-hunt-va',
      'outdoor-living-clarksville-md',
      'outdoor-living-ellicott-city-md',
      'outdoor-living-north-potomac-md',
      'outdoor-living-warrenton-va',
      'outdoor-living-cabin-john-md',
      'outdoor-living-garrett-park-md',
      'outdoor-living-west-friendship-md',
      'outdoor-living-alexandria-va',
      'outdoor-living-glenwood-md',
      'outdoor-living-ashton-md',
      'outdoor-living-olney-md',
      'outdoor-living-reston-va',
      'outdoor-living-woodbine-md',
      'outdoor-living-brunswick-md',
      'outdoor-living-aldie-va',
      // SEO round 13 adds two outdoor-living pages.
      'outdoor-living-annandale-va',
      'outdoor-living-kensington-md',
    ]);
    for (const key of Object.keys(CONTENT)) {
      if (key.startsWith('outdoor-living-') || key.startsWith('stairs-')) {
        expect(allowed.has(key), key).toBe(true);
      }
    }
    expect(CONTENT).not.toHaveProperty('outdoor-living-brambleton-va');
    expect(CONTENT).not.toHaveProperty('stairs-brambleton-va');
  });

  it('keeps the ten openings unique and the copy customer-facing', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const banned =
      /this page|tagged to|in the gallery|no photo is shown|so none is shown|stays separate on the estimate|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration/i;
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      const body = [
        entry.h1,
        entry.metaTitle,
        entry.metaDescription,
        ...entry.paragraphs,
        ...(entry.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ].join('\n');
      expect(body, `${service}-${city}`).not.toMatch(banned);
    }
  });

  it('limits the outdoor-living price to the published full-build range', () => {
    const loudoun = CONTENT['outdoor-living-loudoun-county-va']!;
    const loudounBody = [...loudoun.paragraphs, ...loudoun.faqs!.map((faq) => faq.answer)].join('\n');
    expect(loudounBody).toContain('$35k–$80k+');
    for (const [service, city] of PAGES) {
      if (service === 'outdoor-living' && city === 'loudoun-county-va') continue;
      const entry = CONTENT[`${service}-${city}`]!;
      const body = [...entry.paragraphs, ...(entry.faqs ?? []).map((faq) => faq.answer)].join('\n');
      expect(body, `${service}-${city}`).not.toMatch(/\$[\d,]+/);
      expect(body).toMatch(/free written estimate after a site walk/i);
    }
  });

  it('states the stair permit rule on both stair pages', () => {
    for (const city of ['loudoun-county-va', 'martinsburg-wv'] as const) {
      const entry = CONTENT[`stairs-${city}`]!;
      const body = [...entry.paragraphs, ...entry.faqs!.map((faq) => faq.answer)].join('\n');
      expect(body).toMatch(/treads, risers, or balusters on a sound stair usually needs no permit/i);
      expect(body).toMatch(/structural or layout changes, and new exterior stairs, do/i);
      expect(body).toMatch(/we confirm with the county before work starts/i);
    }
  });
});

describe('REA-2385 round 6 Tier A towns', () => {
  const PAGES = [
    ['kitchens', 'garrett-park-md', 'Kitchen Remodeling in Garrett Park, MD'],
    ['bathrooms', 'garrett-park-md', 'Bathroom Remodeling in Garrett Park, MD'],
    ['basements', 'garrett-park-md', 'Basement Finishing in Garrett Park, MD'],
    ['kitchens', 'bethesda-md', 'Kitchen Remodeling in Bethesda, MD'],
    ['bathrooms', 'bethesda-md', 'Bathroom Remodeling in Bethesda, MD'],
    ['basements', 'bethesda-md', 'Basement Finishing in Bethesda, MD'],
    ['kitchens', 'arlington-va', 'Kitchen Remodeling in Arlington, VA'],
    ['bathrooms', 'arlington-va', 'Bathroom Remodeling in Arlington, VA'],
    ['basements', 'arlington-va', 'Basement Finishing in Arlington, VA'],
    ['kitchens', 'potomac-md', 'Kitchen Remodeling in Potomac, MD'],
    ['bathrooms', 'potomac-md', 'Bathroom Remodeling in Potomac, MD'],
    ['basements', 'potomac-md', 'Basement Finishing in Potomac, MD'],
    ['kitchens', 'cabin-john-md', 'Kitchen Remodeling in Cabin John, MD'],
    ['bathrooms', 'cabin-john-md', 'Bathroom Remodeling in Cabin John, MD'],
    ['basements', 'cabin-john-md', 'Basement Finishing in Cabin John, MD'],
    ['kitchens', 'west-friendship-md', 'Kitchen Remodeling in West Friendship, MD'],
    ['bathrooms', 'west-friendship-md', 'Bathroom Remodeling in West Friendship, MD'],
    ['basements', 'west-friendship-md', 'Basement Finishing in West Friendship, MD'],
    ['kitchens', 'chevy-chase-md', 'Kitchen Remodeling in Chevy Chase, MD'],
    ['bathrooms', 'chevy-chase-md', 'Bathroom Remodeling in Chevy Chase, MD'],
    ['basements', 'chevy-chase-md', 'Basement Finishing in Chevy Chase, MD'],
    ['kitchens', 'catharpin-va', 'Kitchen Remodeling in Catharpin, VA'],
    ['bathrooms', 'catharpin-va', 'Bathroom Remodeling in Catharpin, VA'],
    ['basements', 'catharpin-va', 'Basement Finishing in Catharpin, VA'],
  ] as const;

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
  });

  it('does not clone the 24 openings', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
  });

  it('publishes no other combo for these towns', () => {
    const allowed = new Set([
      ...PAGES.map(([service, city]) => `${service}-${city}`),
      // Round 12 adds additions, decks, and outdoor living for Bethesda and Potomac.
      'additions-bethesda-md',
      'decks-bethesda-md',
      'outdoor-living-bethesda-md',
      'additions-potomac-md',
      'decks-potomac-md',
      'outdoor-living-potomac-md',
      // Round 13 adds additions, decks, and outdoor living for Arlington and Chevy Chase.
      'additions-arlington-va',
      'decks-arlington-va',
      'outdoor-living-arlington-va',
      'additions-chevy-chase-md',
      'decks-chevy-chase-md',
      'outdoor-living-chevy-chase-md',
      // Round 17 adds additions, decks, and outdoor living for Cabin John,
      // Garrett Park, and West Friendship.
      'additions-cabin-john-md',
      'decks-cabin-john-md',
      'outdoor-living-cabin-john-md',
      'additions-garrett-park-md',
      'decks-garrett-park-md',
      'outdoor-living-garrett-park-md',
      'additions-west-friendship-md',
      'decks-west-friendship-md',
      'outdoor-living-west-friendship-md',
    ]);
    for (const city of [
      'garrett-park-md',
      'bethesda-md',
      'arlington-va',
      'potomac-md',
      'cabin-john-md',
      'west-friendship-md',
      'chevy-chase-md',
      'catharpin-va',
    ]) {
      for (const key of Object.keys(CONTENT)) {
        if (keyMatchesCity(key, city)) expect(allowed.has(key), key).toBe(true);
      }
    }
    expect(CONTENT).not.toHaveProperty('kitchens-brambleton-va');
    expect(CONTENT).not.toHaveProperty('stairs-arlington-va');
  });

  it('names the sourced permit office on every new basement page', () => {
    const offices: Record<string, RegExp> = {
      'garrett-park-md': /301-933-7488/,
      'bethesda-md': /240-777-0311/,
      'arlington-va': /2100 Clarendon Boulevard/,
      'potomac-md': /240-777-0311/,
      'cabin-john-md': /240-777-0311/,
      'west-friendship-md': /410-313-2455/,
      'chevy-chase-md': /301-654-7144/,
      'catharpin-va': /792-4311/,
    };
    for (const [city, pattern] of Object.entries(offices)) {
      const entry = CONTENT[`basements-${city}` as keyof typeof CONTENT];
      const text = [
        ...(entry?.paragraphs ?? []),
        ...(entry?.faqs ?? []).map((faq) => faq.answer),
        ...(entry?.sections ?? []).flatMap((section) => section.paragraphs),
      ].join('\n');
      expect(text, city).toMatch(pattern);
    }
  });

  it('keeps the new copy off the site and off the copied basement tiers', () => {
    const siteTalk =
      /own pages|has its own page|county hub|no fee is copied|copied here|left out|not repeated here|nokesville's page|cost guide/i;
    const tiers = /\$65,000|\$85,000|\$110,000|\$150,000|\$300,000|mayflower/i;
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      const text = [
        entry.metaDescription,
        ...entry.paragraphs,
        ...(entry.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
        ...(entry.sections ?? []).flatMap((section) => [
          section.title,
          ...section.paragraphs,
          ...(section.links ?? []).map((link) => link.label),
        ]),
      ].join('\n');
      expect(text, `${service}-${city}`).not.toMatch(siteTalk);
      if (service === 'basements') {
        expect(text, city).toMatch(/\$55,000/);
        expect(text, city).toMatch(/free written estimate after a site walk/i);
        expect(text, city).not.toMatch(tiers);
      }
    }
    for (const slug of [
      'garrett-park-md',
      'bethesda-md',
      'arlington-va',
      'potomac-md',
      'cabin-john-md',
      'west-friendship-md',
      'chevy-chase-md',
      'catharpin-va',
    ]) {
      const area = CITY_DATA[slug];
      const text = [
        area?.description,
        ...(area?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ].join('\n');
      expect(text, slug).not.toMatch(siteTalk);
      expect(text, slug).not.toMatch(/town approval is still|town step is still required/i);
    }
    const garrettKitchen = CONTENT['kitchens-garrett-park-md']!;
    const garrettCabinet = [
      ...garrettKitchen.paragraphs,
      ...garrettKitchen.faqs!.flatMap((faq) => [faq.question, faq.answer]),
      CITY_DATA['garrett-park-md']?.faqs?.map((faq) => faq.answer).join('\n'),
    ].join('\n');
    expect(garrettCabinet).toMatch(/only when the scope/i);
    expect(garrettCabinet).not.toMatch(/town step is still required|town approval is still a separate step/i);
  });
});

describe('REA-2435 round 7 Tier A/B towns', () => {
  const PAGES = [
    ['kitchens', 'glenwood-md', 'Kitchen Remodeling in Glenwood, MD'],
    ['bathrooms', 'glenwood-md', 'Bathroom Remodeling in Glenwood, MD'],
    ['basements', 'glenwood-md', 'Basement Finishing in Glenwood, MD'],
    ['kitchens', 'clarksville-md', 'Kitchen Remodeling in Clarksville, MD'],
    ['bathrooms', 'clarksville-md', 'Bathroom Remodeling in Clarksville, MD'],
    ['basements', 'clarksville-md', 'Basement Finishing in Clarksville, MD'],
    ['kitchens', 'brookeville-md', 'Kitchen Remodeling in Brookeville, MD'],
    ['bathrooms', 'brookeville-md', 'Bathroom Remodeling in Brookeville, MD'],
    ['basements', 'brookeville-md', 'Basement Finishing in Brookeville, MD'],
    ['kitchens', 'broad-run-va', 'Kitchen Remodeling in Broad Run, VA'],
    ['bathrooms', 'broad-run-va', 'Bathroom Remodeling in Broad Run, VA'],
    ['basements', 'broad-run-va', 'Basement Finishing in Broad Run, VA'],
    ['kitchens', 'kensington-md', 'Kitchen Remodeling in Kensington, MD'],
    ['bathrooms', 'kensington-md', 'Bathroom Remodeling in Kensington, MD'],
    ['basements', 'kensington-md', 'Basement Finishing in Kensington, MD'],
    ['kitchens', 'woodbine-md', 'Kitchen Remodeling in Woodbine, MD'],
    ['bathrooms', 'woodbine-md', 'Bathroom Remodeling in Woodbine, MD'],
    ['basements', 'woodbine-md', 'Basement Finishing in Woodbine, MD'],
    ['kitchens', 'dickerson-md', 'Kitchen Remodeling in Dickerson, MD'],
    ['bathrooms', 'dickerson-md', 'Bathroom Remodeling in Dickerson, MD'],
    ['basements', 'dickerson-md', 'Basement Finishing in Dickerson, MD'],
    ['kitchens', 'fairfax-va', 'Kitchen Remodeling in Fairfax, VA'],
    ['bathrooms', 'fairfax-va', 'Bathroom Remodeling in Fairfax, VA'],
    ['basements', 'fairfax-va', 'Basement Finishing in Fairfax, VA'],
  ] as const;

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
  });

  it('does not clone the 21 openings', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
  });

  it('publishes no other combo for these towns', () => {
    const allowed = new Set([
      ...PAGES.map(([service, city]) => `${service}-${city}`),
      'additions-clarksville-md',
      'decks-clarksville-md',
      'outdoor-living-clarksville-md',
      'additions-glenwood-md',
      'decks-glenwood-md',
      'outdoor-living-glenwood-md',
      // Round 19 adds Kensington decks, Dickerson decks, and the three Woodbine pages.
      'decks-kensington-md',
      'decks-dickerson-md',
      'decks-woodbine-md',
      'outdoor-living-woodbine-md',
      'additions-woodbine-md',
      // Round 20 adds Brookeville decks and Kensington additions.
      'decks-brookeville-md',
      'additions-kensington-md',
      // SEO round 13 adds Kensington outdoor living.
      'outdoor-living-kensington-md',
    ]);
    for (const city of [
      'glenwood-md',
      'clarksville-md',
      'brookeville-md',
      'broad-run-va',
      'kensington-md',
      'woodbine-md',
      'dickerson-md',
      'fairfax-va',
    ]) {
      for (const key of Object.keys(CONTENT)) {
        if (keyMatchesCity(key, city)) expect(allowed.has(key), key).toBe(true);
      }
    }
    expect(CONTENT).not.toHaveProperty('stairs-broad-run-va');
  });

  it('names the sourced permit office on every new basement page', () => {
    const offices: Record<string, RegExp> = {
      'glenwood-md': /410-313-2455/,
      'clarksville-md': /410-313-2455/,
      'brookeville-md': /301-570-4465/,
      'broad-run-va': /703-777-0220/,
      'kensington-md': /301-949-2424/,
      'woodbine-md': /410-313-2455/,
      'dickerson-md': /240-777-0311/,
      'fairfax-va': /\(703\) 385-7830/,
    };
    for (const [city, pattern] of Object.entries(offices)) {
      const entry = CONTENT[`basements-${city}` as keyof typeof CONTENT];
      const text = [
        ...(entry?.paragraphs ?? []),
        ...(entry?.faqs ?? []).map((faq) => faq.answer),
        ...(entry?.sections ?? []).flatMap((section) => section.paragraphs),
      ].join('\n');
      expect(text, city).toMatch(pattern);
    }
  });

  it('keeps the new copy off the site and off the copied basement tiers', () => {
    const siteTalk =
      /own pages|has its own page|county hub|no fee is copied|copied here|left out|not repeated here|nokesville's page|cost guide/i;
    const tiers = /\$65,000|\$85,000|\$110,000|\$150,000|\$300,000|mayflower/i;
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      const text = [
        entry.metaDescription,
        ...entry.paragraphs,
        ...(entry.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
        ...(entry.sections ?? []).flatMap((section) => [
          section.title,
          ...section.paragraphs,
          ...(section.links ?? []).map((link) => link.label),
        ]),
      ].join('\n');
      expect(text, `${service}-${city}`).not.toMatch(siteTalk);
      if (service === 'basements') {
        expect(text, city).toMatch(/\$55,000/);
        expect(text, city).toMatch(/free written estimate after a site walk/i);
        expect(text, city).not.toMatch(tiers);
      }
    }
    for (const slug of [
      'glenwood-md',
      'clarksville-md',
      'brookeville-md',
      'broad-run-va',
      'kensington-md',
      'woodbine-md',
      'dickerson-md',
      'fairfax-va',
    ]) {
      const area = CITY_DATA[slug];
      const text = [
        area?.description,
        ...(area?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ].join('\n');
      expect(text, slug).not.toMatch(siteTalk);
      expect(text, slug).not.toMatch(/town approval is still|town step is still required/i);
      expect(text, slug).not.toMatch(/MHIC|maryland license/i);
      expect(text, slug).not.toMatch(/the same note says|the county list says/i);
    }
  });

  it('keeps Woodbine, Dickerson, and the research-note phrases inside the review fix', () => {
    const researchVoice = /the same note says|the county list says/i;
    const dickersonOverclaim =
      /county permits only|not on the|extra-permit list|not listed among the municipalities/i;
    const woodbineOverclaim =
      /Woodbine is Howard County|Carroll County rules do not transfer|northwest Howard County/i;
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      const text = [
        entry.metaDescription,
        ...entry.paragraphs,
        ...(entry.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
        ...(entry.sections ?? []).flatMap((section) => section.paragraphs),
      ].join('\n');
      expect(text, `${service}-${city}`).not.toMatch(researchVoice);
      if (city === 'dickerson-md') expect(text, service).not.toMatch(dickersonOverclaim);
      if (city === 'woodbine-md') {
        expect(text, service).not.toMatch(woodbineOverclaim);
        expect(text, service).toMatch(/parcel/i);
        expect(text, service).toMatch(/Carroll County/);
      }
    }
    const woodbine = [
      CITY_DATA['woodbine-md']?.description,
      CITY_DATA['woodbine-md']?.seoDescription,
      ...(CITY_DATA['woodbine-md']?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(woodbine).toMatch(/parcel/i);
    expect(woodbine).toMatch(/5407 Woodbine Road/);
    expect(woodbine).not.toMatch(woodbineOverclaim);
    const dickerson = [
      CITY_DATA['dickerson-md']?.description,
      ...(CITY_DATA['dickerson-md']?.faqs ?? []).map((faq) => faq.answer),
    ].join('\n');
    expect(dickerson).toMatch(/confirm the permit steps for the parcel/i);
    expect(dickerson).not.toMatch(dickersonOverclaim);
    expect(dickerson).not.toMatch(researchVoice);
  });
});

describe('REA-2442 round 8 richest-county towns', () => {
  const PAGES = [
    ['kitchens', 'delaplane-va', 'Kitchen Remodeling in Delaplane, VA'],
    ['bathrooms', 'delaplane-va', 'Bathroom Remodeling in Delaplane, VA'],
    ['basements', 'delaplane-va', 'Basement Finishing in Delaplane, VA'],
    ['kitchens', 'marriottsville-md', 'Kitchen Remodeling in Marriottsville, MD'],
    ['bathrooms', 'marriottsville-md', 'Bathroom Remodeling in Marriottsville, MD'],
    ['basements', 'marriottsville-md', 'Basement Finishing in Marriottsville, MD'],
    ['kitchens', 'ellicott-city-md', 'Kitchen Remodeling in Ellicott City, MD'],
    ['bathrooms', 'ellicott-city-md', 'Bathroom Remodeling in Ellicott City, MD'],
    ['basements', 'ellicott-city-md', 'Basement Finishing in Ellicott City, MD'],
    ['kitchens', 'laytonsville-md', 'Kitchen Remodeling in Laytonsville, MD'],
    ['bathrooms', 'laytonsville-md', 'Bathroom Remodeling in Laytonsville, MD'],
    ['basements', 'laytonsville-md', 'Basement Finishing in Laytonsville, MD'],
    ['kitchens', 'barnesville-md', 'Kitchen Remodeling in Barnesville, MD'],
    ['bathrooms', 'barnesville-md', 'Bathroom Remodeling in Barnesville, MD'],
    ['basements', 'barnesville-md', 'Basement Finishing in Barnesville, MD'],
    ['kitchens', 'olney-md', 'Kitchen Remodeling in Olney, MD'],
    ['bathrooms', 'olney-md', 'Bathroom Remodeling in Olney, MD'],
    ['basements', 'olney-md', 'Basement Finishing in Olney, MD'],
    ['kitchens', 'ashton-md', 'Kitchen Remodeling in Ashton, MD'],
    ['bathrooms', 'ashton-md', 'Bathroom Remodeling in Ashton, MD'],
    ['basements', 'ashton-md', 'Basement Finishing in Ashton, MD'],
    ['kitchens', 'north-potomac-md', 'Kitchen Remodeling in North Potomac, MD'],
    ['bathrooms', 'north-potomac-md', 'Bathroom Remodeling in North Potomac, MD'],
    ['basements', 'north-potomac-md', 'Basement Finishing in North Potomac, MD'],
  ] as const;

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
  });

  it('does not clone the 24 openings', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
  });

  it('publishes no other combo for these towns', () => {
    const allowed = new Set([
      ...PAGES.map(([service, city]) => `${service}-${city}`),
      'additions-ellicott-city-md',
      'decks-ellicott-city-md',
      'outdoor-living-ellicott-city-md',
      'additions-north-potomac-md',
      'decks-north-potomac-md',
      'outdoor-living-north-potomac-md',
      'additions-olney-md',
      'decks-olney-md',
      'outdoor-living-olney-md',
      'additions-ashton-md',
      'decks-ashton-md',
      'outdoor-living-ashton-md',
      // Round 20 adds Laytonsville additions.
      'additions-laytonsville-md',
    ]);
    for (const city of [
      'delaplane-va',
      'marriottsville-md',
      'ellicott-city-md',
      'laytonsville-md',
      'barnesville-md',
      'olney-md',
      'ashton-md',
      'north-potomac-md',
    ]) {
      for (const key of Object.keys(CONTENT)) {
        if (keyMatchesCity(key, city)) expect(allowed.has(key), key).toBe(true);
      }
    }
    expect(CONTENT).not.toHaveProperty('stairs-delaplane-va');
    expect(CONTENT).not.toHaveProperty('kitchens-brambleton-va');
  });

  it('names the sourced permit office on every new basement page', () => {
    const offices: Record<string, RegExp> = {
      'delaplane-va': /540-422-8230/,
      'marriottsville-md': /410-313-2455/,
      'ellicott-city-md': /410-313-2455/,
      'laytonsville-md': /301-869-0042/,
      'barnesville-md': /240-415-1659/,
      'olney-md': /240-777-0311/,
      'ashton-md': /240-777-0311/,
      'north-potomac-md': /240-777-0311/,
    };
    for (const [city, pattern] of Object.entries(offices)) {
      const entry = CONTENT[`basements-${city}` as keyof typeof CONTENT];
      const text = [
        ...(entry?.paragraphs ?? []),
        ...(entry?.faqs ?? []).map((faq) => faq.answer),
        ...(entry?.sections ?? []).flatMap((section) => section.paragraphs),
      ].join('\n');
      expect(text, city).toMatch(pattern);
    }
  });

  it('keeps the new copy off the site and off the copied basement tiers', () => {
    const siteTalk =
      /own pages|has its own page|county hub|no fee is copied|copied here|left out|not repeated here|nokesville's page|cost guide/i;
    const tiers = /\$65,000|\$85,000|\$110,000|\$150,000|\$300,000|mayflower/i;
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      const text = [
        entry.metaDescription,
        ...entry.paragraphs,
        ...(entry.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
        ...(entry.sections ?? []).flatMap((section) => [
          section.title,
          ...section.paragraphs,
          ...(section.links ?? []).map((link) => link.label),
        ]),
      ].join('\n');
      expect(text, `${service}-${city}`).not.toMatch(siteTalk);
      if (service === 'basements') {
        expect(text, city).toMatch(/\$55,000/);
        expect(text, city).toMatch(/free written estimate after a site walk/i);
        expect(text, city).not.toMatch(tiers);
      }
    }
    for (const slug of [
      'delaplane-va',
      'marriottsville-md',
      'ellicott-city-md',
      'laytonsville-md',
      'barnesville-md',
      'olney-md',
      'ashton-md',
      'north-potomac-md',
    ]) {
      const area = CITY_DATA[slug];
      const text = [
        area?.description,
        area?.seoDescription,
        ...(area?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ].join('\n');
      expect(text, slug).not.toMatch(siteTalk);
      expect(text, slug).not.toMatch(/MHIC|maryland license/i);
      expect(text, slug).not.toMatch(/the same note says|the county list says|the list says/i);
    }
  });

  it('states Ellicott City as both ZIPs and keeps Delaplane parcel-dependent', () => {
    const ellicott = [
      CITY_DATA['ellicott-city-md']?.description,
      ...(CITY_DATA['ellicott-city-md']?.faqs ?? []).map((faq) => faq.answer),
    ].join('\n');
    expect(ellicott).toMatch(/21042/);
    expect(ellicott).toMatch(/21043/);
    expect(ellicott).toMatch(/3430 Courthouse Drive/);
    expect(ellicott).toMatch(/parcel/i);
    expect(ellicott).not.toMatch(/both use that office|both file at|Both ZIPs use/i);
    const marriottsville = [
      CITY_DATA['marriottsville-md']?.description,
      ...(CITY_DATA['marriottsville-md']?.faqs ?? []).map((faq) => faq.answer),
    ].join('\n');
    expect(marriottsville).toMatch(/parcel/i);
    expect(marriottsville).not.toMatch(/western Howard County/i);
    const laytonsville = [
      CITY_DATA['laytonsville-md']?.description,
      ...(CITY_DATA['laytonsville-md']?.faqs ?? []).map((faq) => faq.answer),
    ].join('\n');
    expect(laytonsville).toMatch(/When the parcel is in the Town of Laytonsville/);
    expect(laytonsville).toMatch(/does not, by itself/);
    const barnesville = [
      CITY_DATA['barnesville-md']?.description,
      ...(CITY_DATA['barnesville-md']?.faqs ?? []).map((faq) => faq.answer),
    ].join('\n');
    expect(barnesville).toMatch(/neither town/);
    const delaplane = [
      CITY_DATA['delaplane-va']?.description,
      ...(CITY_DATA['delaplane-va']?.faqs ?? []).map((faq) => faq.answer),
    ].join('\n');
    expect(delaplane).toMatch(/parcel/i);
    expect(delaplane).toMatch(/540-422-8230/);
    expect(delaplane).not.toMatch(/does not exist|not found/i);
  });
});

describe('REA-2451 round 9 Fairfax-area service pages', () => {
  const PAGES = [
    ['kitchens', 'dunn-loring-va', 'Kitchen Remodeling in Dunn Loring, VA'],
    ['bathrooms', 'dunn-loring-va', 'Bathroom Remodeling in Dunn Loring, VA'],
    ['basements', 'dunn-loring-va', 'Basement Finishing in Dunn Loring, VA'],
    ['kitchens', 'fairfax-station-va', 'Kitchen Remodeling in Fairfax Station, VA'],
    ['bathrooms', 'fairfax-station-va', 'Bathroom Remodeling in Fairfax Station, VA'],
    ['basements', 'fairfax-station-va', 'Basement Finishing in Fairfax Station, VA'],
    ['kitchens', 'oakton-va', 'Kitchen Remodeling in Oakton, VA'],
    ['bathrooms', 'oakton-va', 'Bathroom Remodeling in Oakton, VA'],
    ['basements', 'oakton-va', 'Basement Finishing in Oakton, VA'],
    ['kitchens', 'clifton-va', 'Kitchen Remodeling in Clifton, VA'],
    ['bathrooms', 'clifton-va', 'Bathroom Remodeling in Clifton, VA'],
    ['basements', 'clifton-va', 'Basement Finishing in Clifton, VA'],
    ['kitchens', 'fort-hunt-va', 'Kitchen Remodeling in Fort Hunt, VA'],
    ['bathrooms', 'fort-hunt-va', 'Bathroom Remodeling in Fort Hunt, VA'],
    ['basements', 'fort-hunt-va', 'Basement Finishing in Fort Hunt, VA'],
    ['kitchens', 'falls-church-va', 'Kitchen Remodeling in Falls Church, VA'],
    ['bathrooms', 'falls-church-va', 'Bathroom Remodeling in Falls Church, VA'],
    ['basements', 'falls-church-va', 'Basement Finishing in Falls Church, VA'],
  ] as const;

  const REVIVED = [
    'kitchens-clifton-va',
    'bathrooms-clifton-va',
    'basements-clifton-va',
    'kitchens-fairfax-station-va',
    'bathrooms-fairfax-station-va',
    'basements-fairfax-station-va',
  ] as const;

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  it('does not clone the 18 openings', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
  });

  it('publishes Clifton and Fairfax Station again and leaves the other retirements', () => {
    for (const key of REVIVED) {
      expect(RETIRED_COMBOS).not.toHaveProperty(key);
      expect(CONTENT).toHaveProperty(key);
    }
    expect(RETIRED_COMBOS).toHaveProperty('basements-burke-va');
    expect(RETIRED_COMBOS).toHaveProperty('bathrooms-middleburg-va');
    expect(RETIRED_COMBOS).toHaveProperty('basements-middleburg-va');
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-burke-va');
  });

  it('names both contacts where the mailing name can be either office', () => {
    const fortHunt = [
      ...(CONTENT['basements-fort-hunt-va']?.paragraphs ?? []),
      ...(CONTENT['basements-fort-hunt-va']?.faqs ?? []).map((faq) => faq.answer),
    ].join('\n');
    expect(fortHunt).toMatch(/703-746-4200/);
    expect(fortHunt).toMatch(/703-222-0801/);
    const fallsChurch = [
      ...(CONTENT['basements-falls-church-va']?.paragraphs ?? []),
      ...(CONTENT['basements-falls-church-va']?.faqs ?? []).map((faq) => faq.answer),
      CITY_DATA['falls-church-va']?.description,
    ].join('\n');
    expect(fallsChurch).toMatch(/703-248-5080/);
    expect(fallsChurch).toMatch(/703-222-0801/);
    expect(fallsChurch).not.toMatch(/median year built|centered on the city|HARB/i);
  });

  it('keeps Oakton, Dunn Loring, and Clifton conditional', () => {
    expect(CITY_DATA['oakton-va']?.description).toMatch(/If the home is inside the Town of Vienna/);
    expect(CITY_DATA['oakton-va']?.description).not.toMatch(/It is not part of the Town of Vienna/);
    expect(CITY_DATA['dunn-loring-va']?.description).toMatch(/If the home is inside the Town of Vienna/);
    expect(CITY_DATA['dunn-loring-va']?.description).not.toMatch(/Building permits go through Fairfax County/);
    expect(CITY_DATA['clifton-va']?.description).toMatch(/one-quarter of a square mile/);
    expect(CITY_DATA['clifton-va']?.description).toMatch(/If the home is inside the Town of Clifton/);
    expect(CITY_DATA['clifton-va']?.description).toMatch(/purely internal/i);
    expect(CITY_DATA['clifton-va']?.description).toMatch(/Construction or renovation of a building is a separate path/);
    expect(CITY_DATA['fairfax-station-va']?.description).toMatch(/parcel/i);
    expect(CITY_DATA['fort-hunt-va']?.description).not.toMatch(/not Alexandria Code Administration/);
  });

  it('does not claim a trade license and does not treat every Clifton kitchen as a use permit', () => {
    const body = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`];
      return [
        ...(entry?.paragraphs ?? []),
        ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ].join('\n');
    }).join('\n');
    expect(body).not.toMatch(/separately licensed/);
    const kitchen = CONTENT['kitchens-clifton-va'];
    const kitchenBody = [...(kitchen?.paragraphs ?? []), ...(kitchen?.faqs ?? []).map((faq) => faq.answer)].join('\n');
    expect(kitchenBody).toMatch(/not a permit the town issues/);
    expect(kitchenBody).toMatch(/separate path/);
    expect(kitchenBody).not.toMatch(/A renovation of a building in the town needs a use permit/);
  });
});

describe('REA-2495 round 11 richest-county towns', () => {
  const PAGES = [
    ['kitchens', 'annandale-va', 'Kitchen Remodeling in Annandale, VA'],
    ['bathrooms', 'annandale-va', 'Bathroom Remodeling in Annandale, VA'],
    ['basements', 'annandale-va', 'Basement Finishing in Annandale, VA'],
    ['kitchens', 'rockville-md', 'Kitchen Remodeling in Rockville, MD'],
    ['bathrooms', 'rockville-md', 'Bathroom Remodeling in Rockville, MD'],
    ['basements', 'rockville-md', 'Basement Finishing in Rockville, MD'],
    ['kitchens', 'derwood-md', 'Kitchen Remodeling in Derwood, MD'],
    ['bathrooms', 'derwood-md', 'Bathroom Remodeling in Derwood, MD'],
    ['basements', 'derwood-md', 'Basement Finishing in Derwood, MD'],
    ['kitchens', 'colesville-md', 'Kitchen Remodeling in Colesville, MD'],
    ['bathrooms', 'colesville-md', 'Bathroom Remodeling in Colesville, MD'],
    ['basements', 'colesville-md', 'Basement Finishing in Colesville, MD'],
    ['kitchens', 'takoma-park-md', 'Kitchen Remodeling in Takoma Park, MD'],
    ['bathrooms', 'takoma-park-md', 'Bathroom Remodeling in Takoma Park, MD'],
    ['basements', 'takoma-park-md', 'Basement Finishing in Takoma Park, MD'],
    ['kitchens', 'columbia-md', 'Kitchen Remodeling in Columbia, MD'],
    ['bathrooms', 'columbia-md', 'Bathroom Remodeling in Columbia, MD'],
    ['basements', 'columbia-md', 'Basement Finishing in Columbia, MD'],
    ['kitchens', 'springfield-va', 'Kitchen Remodeling in Springfield, VA'],
    ['bathrooms', 'springfield-va', 'Bathroom Remodeling in Springfield, VA'],
    ['basements', 'springfield-va', 'Basement Finishing in Springfield, VA'],
  ] as const;

  const NEW_AREAS = [
    'annandale-va',
    'rockville-md',
    'derwood-md',
    'colesville-md',
    'takoma-park-md',
    'columbia-md',
  ] as const;

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton|separately licensed/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  // 21 service openings. The round's 27 pages also include the 6 area pages.
  it('does not clone the 21 service openings', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
  });

  it('gives every new service page a metaTitle that is not the fallback', () => {
    const titles = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`]!;
      const serviceTitle = SERVICES.find((item) => item.slug === service)!.title;
      const area = ALL_SERVICE_AREAS.find((item) => item.slug === city)!;
      expect(entry.metaTitle, `${service}-${city}`).toBeTruthy();
      expect(entry.metaTitle).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
      expect(entry.metaTitle!.length).toBeLessThanOrEqual(TITLE_MAX);
      return entry.metaTitle;
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('publishes only kitchens, bathrooms, and basements for the six new towns and Springfield', () => {
    const allowed = new Set([
      ...[...NEW_AREAS, 'springfield-va'].flatMap((city) => [
        `kitchens-${city}`,
        `bathrooms-${city}`,
        `basements-${city}`,
      ]),
      // Round 19 adds one ranked service page for five of these towns.
      'decks-annandale-va',
      'additions-rockville-md',
      'additions-colesville-md',
      'additions-takoma-park-md',
      'additions-columbia-md',
      // Round 20 adds Rockville decks.
      'decks-rockville-md',
      // SEO round 13 adds the missing service pages for these towns.
      'additions-annandale-va',
      'outdoor-living-annandale-va',
      'additions-springfield-va',
      'decks-springfield-va',
      'decks-columbia-md',
    ]);
    for (const city of [...NEW_AREAS, 'springfield-va']) {
      for (const key of Object.keys(CONTENT)) {
        if (keyMatchesCity(key, city)) expect(allowed.has(key), key).toBe(true);
      }
    }
  });

  it('names a sourced permit phone on every new basement page', () => {
    const offices: Record<string, RegExp> = {
      'annandale-va': /703-222-0801/,
      'rockville-md': /240-314-8240/,
      'derwood-md': /240-777-0311/,
      'colesville-md': /240-777-0311/,
      'takoma-park-md': /301-891-7119/,
      'columbia-md': /410-313-2455/,
      'springfield-va': /703-222-0801/,
    };
    for (const [city, pattern] of Object.entries(offices)) {
      const entry = CONTENT[`basements-${city}` as keyof typeof CONTENT];
      const text = [
        ...(entry?.paragraphs ?? []),
        ...(entry?.faqs ?? []).map((faq) => faq.answer),
        ...(entry?.sections ?? []).flatMap((section) => section.paragraphs),
      ].join('\n');
      expect(text, city).toMatch(pattern);
      expect(text, city).toMatch(/\$55,000/);
    }
  });

  it('keeps Rockville, Derwood, Colesville, and Takoma Park conditional', () => {
    expect(CITY_DATA['rockville-md']?.description).toMatch(/city permit only/i);
    expect(CITY_DATA['rockville-md']?.description).toMatch(/20850/);
    expect(CITY_DATA['rockville-md']?.description).toMatch(/20852/);
    expect(CITY_DATA['derwood-md']?.description).toMatch(/When the parcel is inside the City of Rockville/);
    expect(CITY_DATA['derwood-md']?.description).not.toMatch(/mailing address/i);
    expect(CITY_DATA['colesville-md']?.description).toMatch(/20905/);
    expect(CITY_DATA['colesville-md']?.description).toMatch(/county permit area/);
    expect(CITY_DATA['colesville-md']?.description).not.toMatch(/Silver Spring/);
    expect(CITY_DATA['takoma-park-md']?.description).toMatch(/Municipality Letter/);
    expect(CITY_DATA['takoma-park-md']?.description).toMatch(/urban forest tree/i);
    expect(CITY_DATA['columbia-md']?.description).toMatch(/completely separate process/);
    expect(CITY_DATA['annandale-va']?.description).toMatch(/703-222-0801/);
    const body = NEW_AREAS.map((slug) => CITY_DATA[slug]?.description ?? '').join('\n');
    expect(body).not.toMatch(/MHIC|maryland license|census|CDP/i);
  });

  it.each([
    ['docs/seo-round-11-source-table.md', round11PermitSentences],
    ['docs/seo-round-12-source-table.md', round12PermitSentences],
    ['docs/seo-round-13-source-table.md', round13PermitSentences],
    ['docs/seo-round-14-source-table.md', round14PermitSentences],
  ] as const)('%s matches every source-table row to the copy and every permit sentence to a row', (file, sentences) => {
    const root = nodePath.resolve(__dirname, '../..');
    const tablePath = nodePath.join(root, file);
    const table = fs.readFileSync(tablePath, 'utf8');
    const constantsSrc = fs.readFileSync(nodePath.join(root, 'src/lib/constants.ts'), 'utf8');
    const contentSrc = fs.readFileSync(nodePath.join(root, 'src/lib/service-city-content.ts'), 'utf8');
    const copy = `${constantsSrc}\n${contentSrc}`;
    const rows = parseSourceTable(table);
    expect(rows.length).toBeGreaterThan(0);

    const missing = rows.filter((row) => !copy.includes(row.sentence));
    expect(missing.map((row) => `L${row.line}: ${row.sentence}`)).toEqual([]);

    for (const row of rows) {
      expect(row.resolvedUrl, `L${row.line} url`).toMatch(/^https:\/\//);
      expect(row.quote.length, `L${row.line} quote`).toBeGreaterThan(0);
      expect(row.opened, `L${row.line} opened`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }

    const found = sentences(constantsSrc, contentSrc);
    const firstCells = rows.map((row) => row.sentence);
    const uncovered = found.filter(
      (sentence) => !firstCells.some((cell) => cell.length >= 12 && coversSentence(cell, sentence)),
    );
    expect(uncovered).toEqual([]);
    for (const sentence of found) {
      const exact = firstCells.filter((cell) => cell === sentence);
      if (exact.length > 0) expect(exact).toHaveLength(1);
    }
  });

  it.each([
    'docs/seo-round-11-source-table.md',
    'docs/seo-round-12-source-table.md',
    'docs/seo-round-13-source-table.md',
    'docs/seo-round-14-source-table.md',
  ])('%s requires the quote to name the town, ZIP, or office a boundary sentence is about', (file) => {
    const root = nodePath.resolve(__dirname, '../..');
    const table = fs.readFileSync(nodePath.join(root, file), 'utf8');
    const misses = parseSourceTable(table).flatMap((row) => {
      const anchors = boundaryAnchors(row.sentence);
      if (!anchors) return [];
      if (anchors.length === 0) {
        return [`L${row.line} names no town, ZIP, or office: ${row.sentence}`];
      }
      const quote = row.quote.toLowerCase();
      const missing = anchors.filter((anchor) => !quote.includes(anchor.toLowerCase()));
      if (missing.length === 0) return [];
      return [`L${row.line} missing ${missing.join(', ')}: ${row.sentence}`];
    });
    expect(misses).toEqual([]);
  });

  it.each([
    ['docs/seo-round-11-source-table.md', round11PermitSentences],
    ['docs/seo-round-12-source-table.md', round12PermitSentences],
    ['docs/seo-round-13-source-table.md', round13PermitSentences],
    ['docs/seo-round-14-source-table.md', round14PermitSentences],
  ] as const)('%s rejects a negation the cited quote does not itself state', (file, sentences) => {
    // A by-itself, mailing-address, or does-not-name/set/tell/decide sentence passes only when the quote contains that same phrase; any other does-not/cannot/may-not sentence passes only when the quote contains not, no, or cannot.
    const root = nodePath.resolve(__dirname, '../..');
    const table = fs.readFileSync(nodePath.join(root, file), 'utf8');
    const constantsSrc = fs.readFileSync(nodePath.join(root, 'src/lib/constants.ts'), 'utf8');
    const contentSrc = fs.readFileSync(nodePath.join(root, 'src/lib/service-city-content.ts'), 'utf8');
    const rows = parseSourceTable(table);
    const misses = sentences(constantsSrc, contentSrc).flatMap((sentence) => {
      if (!NEGATION_SENTENCE.test(sentence)) return [];
      const quote = rows.find((row) => coversSentence(row.sentence, sentence))?.quote ?? '';
      if (quoteLicensesNegation(sentence, quote)) return [];
      return [sentence];
    });
    expect(misses).toEqual([]);
  });
});

/** A markdown table cell, with escaped pipes and asterisks restored. */
function unescapeMarkdownCell(cell: string): string {
  return cell.replace(/\\([\\|*_])/g, '$1').trim();
}

type SourceRow = {
  line: number;
  sentence: string;
  resolvedUrl: string;
  quote: string;
  opened: string;
};

function parseSourceTable(markdown: string): SourceRow[] {
  const lines = markdown.split('\n');
  const rows: SourceRow[] = [];
  let opened = '';
  let previousUrl = '';
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const dated = line.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
    if (dated) opened = dated[1];
    if (!line.startsWith('|') || line.startsWith('|---') || line.startsWith('| Sentence')) continue;
    const cells = line
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => unescapeMarkdownCell(cell));
    if (cells.length < 3 || !cells[0]) continue;
    const rawUrl = cells[1];
    const resolvedUrl = /^https:\/\//.test(rawUrl) ? rawUrl : rawUrl === 'same PDF' ? previousUrl : rawUrl;
    if (/^https:\/\//.test(rawUrl)) previousUrl = rawUrl;
    // Gap-table rows sit above the source rows and do not cite a URL.
    if (!/^https:\/\//.test(resolvedUrl)) continue;
    rows.push({
      line: index + 1,
      sentence: cells[0],
      resolvedUrl,
      quote: cells[2],
      opened,
    });
  }
  return rows;
}

const BOUNDARY_SENTENCE = /mailing address|\bZIPs?\b|postal|city limits|permit office/i;

/** Longer names first so "Takoma Park" wins over a shorter token. */
const BOUNDARY_TOWNS = [
  "Harper's Choice",
  'Takoma Park',
  'Silver Spring',
  'Ellicott City',
  'West Springfield',
  'North Springfield',
  'Gaithersburg',
  'Colesville',
  'Annandale',
  'Springfield',
  'Rockville',
  'Derwood',
  'Columbia',
  'Wheaton',
  'Fairfax',
  'Silver Spring',
  'Aspen Hill',
  'Bluemont',
  'Myersville',
  'McLean',
  'Great Falls',
  'Falls Church',
  'Chevy Chase',
  'Bethesda',
  'Arlington',
  'Potomac',
  'Vienna',
  'Leesburg',
  'Frederick',
];

/**
 * Towns and ZIPs a mailing, ZIP, postal, city-limits, or permit-office
 * sentence is about. Null when the sentence is not in that class.
 */
function boundaryAnchors(sentence: string): string[] | null {
  if (!BOUNDARY_SENTENCE.test(sentence)) return null;
  const anchors: string[] = [];
  for (const town of BOUNDARY_TOWNS) {
    if (sentence.includes(town)) anchors.push(town);
  }
  for (const match of sentence.matchAll(/\bZIP\s+(\d{5})\b/gi)) anchors.push(match[1]);
  for (const match of sentence.matchAll(/\b(\d{5})\s+address\b/gi)) anchors.push(match[1]);
  return [...new Set(anchors)];
}

const NEGATION_SENTENCE =
  /\b(?:does not|do not|doesn't|don't|by itself|alone|cannot|can't|not enough|not the same|may not|mailing address|ZIP|postal|city limits|which office)\b/i;

/** Address and filing inferences. A different negation in the quote does not license these. */
const INFERENCE_CUES = [
  'by itself',
  'alone',
  'does not tell',
  'does not decide',
  'does not name',
  'does not set',
  'do not tell',
  'do not decide',
  'do not name',
  'do not set',
  'not enough',
  'mailing address',
  'postal',
  'which office',
] as const;

function quoteLicensesNegation(sentence: string, quote: string): boolean {
  if (!quote) return false;
  const sentenceLower = sentence.toLowerCase();
  const quoteLower = quote.toLowerCase();
  const used = INFERENCE_CUES.filter((cue) => sentenceLower.includes(cue));
  const usesZip = /\bZIP\b/.test(sentence);
  if (used.length > 0 || usesZip) {
    if (usesZip && !/\bZIP\b|\b\d{5}\b/.test(quote)) return false;
    return used.every((cue) => quoteLower.includes(cue));
  }
  return /\b(?:not|no|cannot|can't|without)\b/i.test(quote);
}

const PERMIT_SENTENCE =
  /permit|permits|\bcounter\b|jurisdiction|\bDPS\b|Department of Permitting|Land Development Services|city limits|\bmailing\b|\bZIP\b|Tree Impact|\bCertificate\b|inspection|\blicense\b|filing|count(?:y|ies)|cities|\bcity\b|department|\boffice\b|parcel|\bletter\b|approval|\bHours are\b|\bOffice hours\b|\d{1,2}(?::\d{2})?\s*a\.m\.\s*(?:to|–|-)\s*\d{1,2}(?::\d{2})?\s*p\.m\./i;

/** Street address, phone, email, or a "questions go to" contact line. */
const CONTACT_SENTENCE =
  /\bphone\b|questions go to|Housing questions|\d{3}-\d{3}-\d{4}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|\b\d{2,6}\s+[A-Z][A-Za-z0-9.'-]*(?:\s+[A-Z][A-Za-z0-9.'-]*){0,5}\s+(?:Avenue|Ave\.|Street|St\.|Drive|Dr\.|Road|Rd\.|Parkway|Pkwy\.?|Boulevard|Blvd\.|Lane|Ln\.|Court|Ct\.|Way|Circle|Cir\.|Place|Pl\.)\b/;

/** A source-table cell covers a copy sentence when either string contains the other. */
function coversSentence(cell: string, sentence: string): boolean {
  return cell === sentence || sentence.includes(cell) || cell.includes(sentence);
}

/** Declarative copy sentences. FAQ questions are not jurisdiction claims. */
function splitCopySentences(text: string): string[] {
  const abbrev = /(?:a\.m\.|p\.m\.|ave\.|st\.|dr\.|u\.s\.|inc\.|mr\.|mrs\.|md\.|va\.)$/i;
  const weekdays = /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/;
  const sentences: string[] = [];
  for (const para of text.split(/\n+/)) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    let start = 0;
    for (let i = 0; i < trimmed.length; i += 1) {
      const mark = trimmed[i];
      if (!'.!?'.includes(mark) || trimmed[i + 1] !== ' ') continue;
      const rest = trimmed.slice(i + 2);
      if (!rest || !/[A-Z]/.test(rest[0])) continue;
      const window = trimmed.slice(Math.max(0, i - 10), i + 1);
      const nextWord = rest.split(/\s/)[0]?.replace(/[,;:]$/, '') ?? '';
      if (abbrev.test(window) && weekdays.test(nextWord)) continue;
      const sentence = trimmed.slice(start, i + 1).trim();
      if (sentence) sentences.push(sentence);
      let j = i + 1;
      while (trimmed[j] === ' ') j += 1;
      start = j;
      i = j - 1;
    }
    const tail = trimmed.slice(start).trim();
    if (tail) sentences.push(tail);
  }
  return sentences;
}

function stringLiterals(source: string): string[] {
  const literals: string[] = [];
  for (let i = 0; i < source.length; i += 1) {
    const quote = source[i];
    if (quote !== "'" && quote !== '"') continue;
    i += 1;
    let value = '';
    while (i < source.length) {
      if (source[i] === '\\' && i + 1 < source.length) {
        const esc = source[i + 1];
        value += esc === 'n' ? '\n' : esc === 't' ? '\t' : esc;
        i += 2;
        continue;
      }
      if (source[i] === quote) break;
      value += source[i];
      i += 1;
    }
    literals.push(value);
  }
  return literals;
}

function sliceBetween(source: string, startMarker: string, endMarker: string): string {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  if (start < 0 || end < 0) throw new Error(`missing slice marker ${startMarker}`);
  return source.slice(start, end);
}

function collectPermitSentences(area: string, services: string): string[] {
  const seen = new Set<string>();
  const sentences: string[] = [];
  for (const literal of [...stringLiterals(area), ...stringLiterals(services)]) {
    if (!literal.includes(' ') || literal.length < 12) continue;
    if (literal.startsWith('http') || literal.startsWith('/')) continue;
    for (const sentence of splitCopySentences(literal)) {
      if (sentence.endsWith('?')) continue;
      if ((!PERMIT_SENTENCE.test(sentence) && !CONTACT_SENTENCE.test(sentence)) || seen.has(sentence)) continue;
      seen.add(sentence);
      sentences.push(sentence);
    }
  }
  return sentences;
}

/** Permit and jurisdiction sentences in the six round 11 area entries and 21 service entries. */
function round11PermitSentences(constantsSrc: string, contentSrc: string): string[] {
  const area = sliceBetween(constantsSrc, "  'annandale-va': {", '  // ROUND12_AREAS_START');
  const services = sliceBetween(
    contentSrc,
    '  // ── ROUND 11 · ANNANDALE, VA',
    '  // ROUND12_SERVICES_START'
  );
  return collectPermitSentences(area, services);
}

/** Permit and jurisdiction sentences in the four round 12 area entries and 24 service entries. */
function round12PermitSentences(constantsSrc: string, contentSrc: string): string[] {
  const area = sliceBetween(
    constantsSrc,
    '  // ROUND12_AREAS_START',
    '\n  // COUNTY_HUBS_2026_10_START'
  );
  const services = sliceBetween(
    contentSrc,
    '  // ROUND12_SERVICES_START',
    '  // ROUND13_SERVICES_START'
  );
  return collectPermitSentences(area, services);
}

/** Permit and jurisdiction sentences in the 12 round 13 service entries. */
function round13PermitSentences(_constantsSrc: string, contentSrc: string): string[] {
  const services = sliceBetween(
    contentSrc,
    '  // ROUND13_SERVICES_START',
    '  // ROUND14_SERVICES_START'
  );
  return collectPermitSentences('', services);
}

/** Permit and jurisdiction sentences in the 14 round 14 service entries. */
function round14PermitSentences(_constantsSrc: string, contentSrc: string): string[] {
  const services = sliceBetween(
    contentSrc,
    '  // ROUND14_SERVICES_START',
    '  // ROUND17_SERVICES_START'
  );
  return collectPermitSentences('', services);
}

describe('REA-2476 round 10 Fairfax additions and decks', () => {
  const PAGES = [
    ['additions', 'dunn-loring-va', 'Home Additions in Dunn Loring, VA'],
    ['decks', 'dunn-loring-va', 'Decks in Dunn Loring, VA'],
    ['outdoor-living', 'dunn-loring-va', 'Outdoor Living in Dunn Loring, VA'],
    ['additions', 'fairfax-station-va', 'Home Additions in Fairfax Station, VA'],
    ['decks', 'fairfax-station-va', 'Decks in Fairfax Station, VA'],
    ['outdoor-living', 'fairfax-station-va', 'Outdoor Living in Fairfax Station, VA'],
    ['additions', 'oakton-va', 'Home Additions in Oakton, VA'],
    ['decks', 'oakton-va', 'Decks in Oakton, VA'],
    ['outdoor-living', 'oakton-va', 'Outdoor Living in Oakton, VA'],
    ['additions', 'clifton-va', 'Home Additions in Clifton, VA'],
    ['decks', 'clifton-va', 'Decks in Clifton, VA'],
    ['outdoor-living', 'clifton-va', 'Outdoor Living in Clifton, VA'],
  ] as const;

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton|VOSB|SDVOSB/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
    expect(body).toMatch(
      /For Fairfax County building-permit questions, contact Land Development Services at 703-222-0801/
    );
    expect(body).toMatch(
      /If the project includes electrical, plumbing, or mechanical work, separate trade permits may be required/
    );
    expect(body).toMatch(/Real Elite does not take electrical work/);
    expect(body).not.toMatch(/If the parcel is in Fairfax County, questions go to/);
    expect(body).not.toMatch(/If the parcel is in Fairfax County, outside the town/);
    expect(body).not.toMatch(/Trade permits are separate/);
    expect(body).not.toMatch(/Dunn Loring-Merrifield station/);
    expect(body).not.toMatch(/not a deck record|not a separate permit library|separate deck page in the permit library/i);
    expect(body).not.toMatch(/do not share a permit counter|do not share an office|do not share a permit counter by default/);
    expect(body).not.toMatch(/homes use/i);
  });

  it('does not clone the 12 openings, titles, or descriptions', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const h1s = PAGES.map(([service, city]) => CONTENT[`${service}-${city}`]!.h1);
    const metas = PAGES.map(([service, city]) => CONTENT[`${service}-${city}`]!.metaDescription);
    expect(new Set(h1s).size).toBe(PAGES.length);
    expect(new Set(metas).size).toBe(PAGES.length);
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      const others = Object.entries(CONTENT).filter(([key]) => key !== `${service}-${city}`);
      expect(others.some(([, other]) => other?.h1 === entry.h1)).toBe(false);
      expect(others.some(([, other]) => other?.metaDescription === entry.metaDescription)).toBe(false);
    }
  });

  it('does not reintroduce the retired combos', () => {
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-burke-va');
    expect(CONTENT).not.toHaveProperty('kitchens-hagerstown-md');
    expect(CONTENT).not.toHaveProperty('additions-hagerstown-md');
    expect(RETIRED_COMBOS).toHaveProperty('basements-burke-va');
  });

  it('keeps Clifton on the town path and the other three towns conditional', () => {
    const clifton = [
      ...(CONTENT['additions-clifton-va']?.paragraphs ?? []),
      ...(CONTENT['additions-clifton-va']?.faqs ?? []).map((faq) => faq.answer),
    ].join('\n');
    expect(clifton).toMatch(/\(571\) 781-2404/);
    expect(clifton).toMatch(/Springfield Town of Clifton/);
    expect(clifton).toMatch(/12641 Chapel Rd/);
    expect(clifton).toMatch(/703-222-0801/);
    const dunn = [
      ...(CONTENT['additions-dunn-loring-va']?.paragraphs ?? []),
      ...(CONTENT['additions-dunn-loring-va']?.faqs ?? []).map((faq) => faq.answer),
    ].join('\n');
    expect(dunn).toMatch(/If the parcel is inside the Town of Vienna/);
    expect(dunn).not.toMatch(/703-255-6300/);
    expect(dunn).toMatch(/703-222-0801/);
  });
});

describe('REA-2572 round 12 Montgomery, Loudoun, Frederick, and deck gaps', () => {
  const PAGES = [
    ['kitchens', 'silver-spring-md', 'Kitchen Remodeling in Silver Spring, MD'],
    ['bathrooms', 'silver-spring-md', 'Bathroom Remodeling in Silver Spring, MD'],
    ['basements', 'silver-spring-md', 'Basement Finishing in Silver Spring, MD'],
    ['kitchens', 'aspen-hill-md', 'Kitchen Remodeling in Aspen Hill, MD'],
    ['bathrooms', 'aspen-hill-md', 'Bathroom Remodeling in Aspen Hill, MD'],
    ['basements', 'aspen-hill-md', 'Basement Finishing in Aspen Hill, MD'],
    ['kitchens', 'bluemont-va', 'Kitchen Remodeling in Bluemont, VA'],
    ['bathrooms', 'bluemont-va', 'Bathroom Remodeling in Bluemont, VA'],
    ['basements', 'bluemont-va', 'Basement Finishing in Bluemont, VA'],
    ['kitchens', 'myersville-md', 'Kitchen Remodeling in Myersville, MD'],
    ['bathrooms', 'myersville-md', 'Bathroom Remodeling in Myersville, MD'],
    ['basements', 'myersville-md', 'Basement Finishing in Myersville, MD'],
    ['additions', 'mclean-va', 'Home Additions in McLean, VA'],
    ['decks', 'mclean-va', 'Decks in McLean, VA'],
    ['outdoor-living', 'mclean-va', 'Outdoor Living in McLean, VA'],
    ['additions', 'great-falls-va', 'Home Additions in Great Falls, VA'],
    ['decks', 'great-falls-va', 'Decks in Great Falls, VA'],
    ['outdoor-living', 'great-falls-va', 'Outdoor Living in Great Falls, VA'],
    ['additions', 'potomac-md', 'Home Additions in Potomac, MD'],
    ['decks', 'potomac-md', 'Decks in Potomac, MD'],
    ['outdoor-living', 'potomac-md', 'Outdoor Living in Potomac, MD'],
    ['additions', 'bethesda-md', 'Home Additions in Bethesda, MD'],
    ['decks', 'bethesda-md', 'Decks in Bethesda, MD'],
    ['outdoor-living', 'bethesda-md', 'Outdoor Living in Bethesda, MD'],
  ] as const;

  const NEW_AREAS = ['silver-spring-md', 'aspen-hill-md', 'bluemont-va', 'myersville-md'] as const;

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton|separately licensed|—/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  it('finishes the six Fairfax descriptions as complete 150-160 character sentences', () => {
    const keys = [
      'additions-mclean-va',
      'decks-mclean-va',
      'outdoor-living-mclean-va',
      'additions-great-falls-va',
      'decks-great-falls-va',
      'outdoor-living-great-falls-va',
    ] as const;
    const descriptions = keys.map((key) => {
      const description = CONTENT[key]!.metaDescription!;
      expect(description.length, description).toBeGreaterThanOrEqual(150);
      expect(description.length, description).toBeLessThanOrEqual(160);
      expect(description, description).toMatch(/[.!?]$/);
      expect(description).toContain('Fairfax County');
      expect(description).not.toMatch(/maryland license|estimate fee|MHIC|WV062432|2705198604/i);
      return description;
    });
    expect(new Set(descriptions).size).toBe(keys.length);
  });

  it('does not clone the 24 openings and gives each a unique metaTitle', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const titles = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`]!;
      const serviceTitle = SERVICES.find((item) => item.slug === service)!.title;
      const area = ALL_SERVICE_AREAS.find((item) => item.slug === city)!;
      expect(entry.metaTitle).toBeTruthy();
      expect(entry.metaTitle).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
      expect(entry.metaTitle!.length).toBeLessThanOrEqual(TITLE_MAX);
      return entry.metaTitle;
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('publishes 28 new urls: 4 areas and 24 service pages', () => {
    for (const slug of NEW_AREAS) {
      expect(ALL_SERVICE_AREAS.some((area) => area.slug === slug), slug).toBe(true);
      expect(CITY_DATA[slug]?.nearbySlugs?.length, slug).toBeGreaterThan(0);
    }
    expect(PAGES).toHaveLength(24);
    const allowed = new Set(
      NEW_AREAS.flatMap((city) => [`kitchens-${city}`, `bathrooms-${city}`, `basements-${city}`])
    );
    // Round 20 adds Myersville decks. The other three new areas stay on the original three services.
    allowed.add('decks-myersville-md');
    for (const city of NEW_AREAS) {
      for (const key of Object.keys(CONTENT)) {
        if (keyMatchesCity(key, city)) expect(allowed.has(key), key).toBe(true);
      }
    }
  });

  it('names a sourced permit phone on every new basement page and states the stretch', () => {
    const offices: Record<string, RegExp> = {
      'silver-spring-md': /\(240\) 777-0311/,
      'aspen-hill-md': /\(240\) 777-0311/,
      'bluemont-va': /703-777-0220/,
      'myersville-md': /301-600-2313/,
    };
    for (const [city, pattern] of Object.entries(offices)) {
      const entry = CONTENT[`basements-${city}` as keyof typeof CONTENT];
      const text = [
        ...(entry?.paragraphs ?? []),
        ...(entry?.faqs ?? []).map((faq) => faq.answer),
        ...(entry?.sections ?? []).flatMap((section) => section.paragraphs),
      ].join('\n');
      expect(text, city).toMatch(pattern);
      expect(text, city).toMatch(/\$55,000/);
    }
    expect(CITY_DATA['bluemont-va']?.description).toMatch(/61 minutes/);
    expect(CITY_DATA['bluemont-va']?.faqs?.map((faq) => faq.answer).join(' ')).toMatch(/outside our primary service radius/);
    expect(CITY_DATA['myersville-md']?.description).toMatch(/55 minutes/);
    expect(CITY_DATA['myersville-md']?.faqs?.map((faq) => faq.answer).join(' ')).toMatch(/outside our primary service radius/);
    expect(CITY_DATA['aspen-hill-md']?.description).toMatch(/20853/);
    expect(CITY_DATA['aspen-hill-md']?.description).toMatch(/20906/);
    expect(CITY_DATA['aspen-hill-md']?.description).toMatch(/\(240\) 777-0311/);
    expect(CITY_DATA['aspen-hill-md']?.description).not.toMatch(/city permit only|111 Maryland|240\.314\.8240/i);
    expect(CITY_DATA['silver-spring-md']?.description).toMatch(/20901/);
    const body = NEW_AREAS.map((slug) => CITY_DATA[slug]?.description ?? '').join('\n');
    expect(body).not.toMatch(/MHIC|maryland license|median home|owner-occupied/i);
    expect(CITY_DATA['silver-spring-md']?.description).not.toMatch(/census/i);
    expect(CITY_DATA['bluemont-va']?.description).not.toMatch(/census/i);
    expect(CITY_DATA['myersville-md']?.description).not.toMatch(/census/i);
  });

  it('does not repeat a full paragraph across the 28 new pages', () => {
    const paragraphs: string[] = [];
    for (const slug of NEW_AREAS) {
      const description = CITY_DATA[slug]?.description ?? '';
      for (const para of description.split(/\n\n+/)) {
        const trimmed = para.trim();
        if (trimmed) paragraphs.push(trimmed);
      }
    }
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      const blocks = [
        ...entry.paragraphs,
        ...(entry.sections ?? []).flatMap((section) => section.paragraphs),
      ];
      for (const para of blocks) paragraphs.push(para.trim());
    }
    const counts = new Map<string, number>();
    for (const para of paragraphs) counts.set(para, (counts.get(para) ?? 0) + 1);
    const dupes = [...counts.entries()]
      .filter(([, count]) => count > 1)
      .map(([para, count]) => `${count}x ${para}`);
    expect(dupes).toEqual([]);
  });
});

describe('REA-2597 round 13 Vienna, Chevy Chase, Arlington, and Falls Church gaps', () => {
  const PAGES = [
    ['additions', 'vienna-va', 'Home Additions in Vienna, VA'],
    ['decks', 'vienna-va', 'Decks in Vienna, VA'],
    ['outdoor-living', 'vienna-va', 'Outdoor Living in Vienna, VA'],
    ['additions', 'chevy-chase-md', 'Home Additions in Chevy Chase, MD'],
    ['decks', 'chevy-chase-md', 'Decks in Chevy Chase, MD'],
    ['outdoor-living', 'chevy-chase-md', 'Outdoor Living in Chevy Chase, MD'],
    ['additions', 'arlington-va', 'Home Additions in Arlington, VA'],
    ['decks', 'arlington-va', 'Decks in Arlington, VA'],
    ['outdoor-living', 'arlington-va', 'Outdoor Living in Arlington, VA'],
    ['additions', 'falls-church-va', 'Home Additions in Falls Church, VA'],
    ['decks', 'falls-church-va', 'Decks in Falls Church, VA'],
    ['outdoor-living', 'falls-church-va', 'Outdoor Living in Falls Church, VA'],
  ] as const;

  const TOWNS = ['vienna-va', 'chevy-chase-md', 'arlington-va', 'falls-church-va'] as const;

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton|separately licensed|—/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  it('does not clone the 12 openings and gives each a unique metaTitle', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const titles = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`]!;
      const serviceTitle = SERVICES.find((item) => item.slug === service)!.title;
      const area = ALL_SERVICE_AREAS.find((item) => item.slug === city)!;
      expect(entry.metaTitle).toBeTruthy();
      expect(entry.metaTitle).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
      expect(entry.metaTitle!.length).toBeLessThanOrEqual(TITLE_MAX);
      return entry.metaTitle;
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('publishes the 12 deferred gap urls and no fifth town', () => {
    expect(PAGES).toHaveLength(12);
    for (const city of TOWNS) {
      expect(ALL_SERVICE_AREAS.some((area) => area.slug === city), city).toBe(true);
      expect(CITY_DATA[city]?.nearbySlugs?.length, city).toBeGreaterThan(0);
      for (const service of ['additions', 'decks', 'outdoor-living'] as const) {
        expect(CONTENT).toHaveProperty(`${service}-${city}`);
      }
    }
    expect(CONTENT).not.toHaveProperty('kitchens-hagerstown-md');
    expect(CONTENT).not.toHaveProperty('additions-hagerstown-md');
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-burke-va');
  });

  it('does not repeat a full paragraph across the 12 new pages', () => {
    const paragraphs: string[] = [];
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      for (const para of entry.paragraphs) paragraphs.push(para.trim());
    }
    const counts = new Map<string, number>();
    for (const para of paragraphs) counts.set(para, (counts.get(para) ?? 0) + 1);
    const dupes = [...counts.entries()]
      .filter(([, count]) => count > 1)
      .map(([para, count]) => `${count}x ${para.slice(0, 80)}`);
    expect(dupes).toEqual([]);
  });
});

describe('REA-2620 round 14 Howard, Loudoun, Fauquier, and North Potomac gaps', () => {
  const PAGES = [
    ['additions', 'clarksville-md', 'Home Additions in Clarksville, MD'],
    ['decks', 'clarksville-md', 'Decks in Clarksville, MD'],
    ['outdoor-living', 'clarksville-md', 'Outdoor Living in Clarksville, MD'],
    ['additions', 'ellicott-city-md', 'Home Additions in Ellicott City, MD'],
    ['decks', 'ellicott-city-md', 'Decks in Ellicott City, MD'],
    ['outdoor-living', 'ellicott-city-md', 'Outdoor Living in Ellicott City, MD'],
    ['additions', 'north-potomac-md', 'Home Additions in North Potomac, MD'],
    ['decks', 'north-potomac-md', 'Decks in North Potomac, MD'],
    ['outdoor-living', 'north-potomac-md', 'Outdoor Living in North Potomac, MD'],
    ['additions', 'warrenton-va', 'Home Additions in Warrenton, VA'],
    ['decks', 'warrenton-va', 'Decks in Warrenton, VA'],
    ['outdoor-living', 'warrenton-va', 'Outdoor Living in Warrenton, VA'],
    ['additions', 'purcellville-va', 'Home Additions in Purcellville, VA'],
    ['decks', 'purcellville-va', 'Decks in Purcellville, VA'],
  ] as const;

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton|separately licensed|—/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  it('does not clone the 14 openings and gives each a unique metaTitle', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const titles = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`]!;
      const serviceTitle = SERVICES.find((item) => item.slug === service)!.title;
      const area = ALL_SERVICE_AREAS.find((item) => item.slug === city)!;
      expect(entry.metaTitle).toBeTruthy();
      expect(entry.metaTitle).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
      expect(entry.metaTitle!.length).toBeLessThanOrEqual(TITLE_MAX);
      return entry.metaTitle;
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('publishes the 14 gap urls and does not add a town, Brambleton, or a retired combo', () => {
    expect(PAGES).toHaveLength(14);
    expect(CONTENT).not.toHaveProperty('kitchens-fulton-md');
    expect(CONTENT).not.toHaveProperty('kitchens-darnestown-md');
    expect(CONTENT).not.toHaveProperty('decks-round-hill-va');
    expect(CONTENT).not.toHaveProperty('additions-brambleton-va');
    expect(CONTENT).not.toHaveProperty('kitchens-hagerstown-md');
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-burke-va');
  });

  it('does not repeat a full paragraph across the 14 new pages', () => {
    const paragraphs: string[] = [];
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      for (const para of entry.paragraphs) paragraphs.push(para.trim());
    }
    const counts = new Map<string, number>();
    for (const para of paragraphs) counts.set(para, (counts.get(para) ?? 0) + 1);
    const dupes = [...counts.entries()]
      .filter(([, count]) => count > 1)
      .map(([para, count]) => `${count}x ${para.slice(0, 80)}`);
    expect(dupes).toEqual([]);
  });
});

describe('REA-2989 round 17 Cabin John, Garrett Park, West Friendship, and Alexandria', () => {
  const PAGES = [
    ['additions', 'cabin-john-md', 'Home Additions in Cabin John, MD'],
    ['decks', 'cabin-john-md', 'Decks in Cabin John, MD'],
    ['outdoor-living', 'cabin-john-md', 'Outdoor Living in Cabin John, MD'],
    ['additions', 'garrett-park-md', 'Home Additions in Garrett Park, MD'],
    ['decks', 'garrett-park-md', 'Decks in Garrett Park, MD'],
    ['outdoor-living', 'garrett-park-md', 'Outdoor Living in Garrett Park, MD'],
    ['additions', 'west-friendship-md', 'Home Additions in West Friendship, MD'],
    ['decks', 'west-friendship-md', 'Decks in West Friendship, MD'],
    ['outdoor-living', 'west-friendship-md', 'Outdoor Living in West Friendship, MD'],
    ['additions', 'alexandria-va', 'Home Additions in Alexandria, VA'],
    ['decks', 'alexandria-va', 'Decks in Alexandria, VA'],
  ] as const;

  function entryStrings(entry: (typeof CONTENT)[keyof typeof CONTENT]) {
    return [
      entry?.h1,
      entry?.metaTitle,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ...(entry?.sections ?? []).flatMap((section) => [
        section.title,
        ...section.paragraphs,
        ...(section.links ?? []).map((link) => link.label),
      ]),
    ].filter((part): part is string => Boolean(part));
  }

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.metaDescription!.length).toBeLessThanOrEqual(160);
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = entryStrings(entry).join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton|separately licensed|—|\bACS\b|\bCDP\b/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  it('does not clone the 11 openings and gives each a unique metaTitle', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const titles = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`]!;
      const serviceTitle = SERVICES.find((item) => item.slug === service)!.title;
      const area = ALL_SERVICE_AREAS.find((item) => item.slug === city)!;
      expect(entry.metaTitle).toBeTruthy();
      expect(entry.metaTitle).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
      expect(entry.metaTitle!.length).toBeLessThanOrEqual(TITLE_MAX);
      return entry.metaTitle;
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('publishes the 11 round-17 urls and does not add a retired combo', () => {
    expect(PAGES).toHaveLength(11);
    expect(CONTENT).not.toHaveProperty('additions-brambleton-va');
    expect(CONTENT).not.toHaveProperty('kitchens-hagerstown-md');
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-burke-va');
    expect(CONTENT).not.toHaveProperty('additions-frederick-va');
    expect(getPostBySlug('fairfax-county-fast-track-basement-review')?.date).toBe('2026-10-14');
  });

  it('does not repeat a sentence from these pages or from any earlier combo', () => {
    const splitSentences = (text: string) =>
      text
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.trim())
        .filter((sentence) => sentence.length >= 40);

    const fresh = new Map<string, string>();
    for (const [service, city] of PAGES) {
      const key = `${service}-${city}` as keyof typeof CONTENT;
      for (const sentence of splitSentences(entryStrings(CONTENT[key]).join(' '))) {
        const prior = fresh.get(sentence);
        expect(prior, sentence).toBeUndefined();
        fresh.set(sentence, key);
      }
    }

    for (const [key, entry] of Object.entries(CONTENT)) {
      if (PAGES.some(([service, city]) => key === `${service}-${city}`)) continue;
      for (const sentence of splitSentences(entryStrings(entry).join(' '))) {
        expect(fresh.has(sentence), `${sentence} also in ${key}`).toBe(false);
      }
    }
  });

  it('keeps West Friendship census figures labeled as ZIP Code Tabulation Area 21794', () => {
    for (const service of ['additions', 'decks', 'outdoor-living'] as const) {
      const text = entryStrings(CONTENT[`${service}-west-friendship-md`]).join('\n');
      expect(text).toMatch(/ZIP Code Tabulation Area 21794/);
      expect(text).toMatch(/not a town|ZIP-tabulation figure/i);
    }
  });
});

describe('REA-2997 round 18 Glenwood, Ashton, Olney, Reston, and Alexandria outdoor living', () => {
  const PAGES = [
    ['outdoor-living', 'alexandria-va', 'Outdoor Living in Alexandria, VA'],
    ['additions', 'glenwood-md', 'Home Additions in Glenwood, MD'],
    ['decks', 'glenwood-md', 'Decks in Glenwood, MD'],
    ['outdoor-living', 'glenwood-md', 'Outdoor Living in Glenwood, MD'],
    ['additions', 'ashton-md', 'Home Additions in Ashton, MD'],
    ['decks', 'ashton-md', 'Decks in Ashton, MD'],
    ['outdoor-living', 'ashton-md', 'Outdoor Living in Ashton, MD'],
    ['additions', 'olney-md', 'Home Additions in Olney, MD'],
    ['decks', 'olney-md', 'Decks in Olney, MD'],
    ['outdoor-living', 'olney-md', 'Outdoor Living in Olney, MD'],
    ['additions', 'reston-va', 'Home Additions in Reston, VA'],
  ] as const;

  function entryStrings(entry: (typeof CONTENT)[keyof typeof CONTENT]) {
    return [
      entry?.h1,
      entry?.metaTitle,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ...(entry?.sections ?? []).flatMap((section) => [
        section.title,
        ...section.paragraphs,
        ...(section.links ?? []).map((link) => link.label),
      ]),
    ].filter((part): part is string => Boolean(part));
  }

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.metaDescription!.length).toBeLessThanOrEqual(160);
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = entryStrings(entry).join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|\bstock\b|estimate fee|\bminutes?\b|\bmiles?\b|veteran-owned|brambleton|separately licensed|—|\bACS\b|\bCDP\b/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  it('does not clone the 11 openings and gives each a unique metaTitle', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const titles = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`]!;
      const serviceTitle = SERVICES.find((item) => item.slug === service)!.title;
      const area = ALL_SERVICE_AREAS.find((item) => item.slug === city)!;
      expect(entry.metaTitle).toBeTruthy();
      expect(entry.metaTitle).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
      expect(entry.metaTitle!.length).toBeLessThanOrEqual(TITLE_MAX);
      return entry.metaTitle;
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('publishes the 11 round-18 service urls and the Montgomery guide', () => {
    expect(PAGES).toHaveLength(11);
    expect(getPostBySlug('montgomery-county-residential-fast-track-review')?.date).toBe('2026-10-14');
    expect(CONTENT).not.toHaveProperty('additions-brambleton-va');
    expect(CONTENT).not.toHaveProperty('kitchens-hagerstown-md');
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-burke-va');
  });

  it('keeps Glenwood on ZIP Code Tabulation Area 21738 and Ashton and Olney as census designated places', () => {
    for (const service of ['additions', 'decks', 'outdoor-living'] as const) {
      const glenwood = entryStrings(CONTENT[`${service}-glenwood-md`]).join('\n');
      expect(glenwood).toMatch(/ZIP Code Tabulation Area 21738/);
      expect(glenwood).toMatch(/not a (Glenwood )?town median|not a census place/i);
      expect(glenwood).not.toMatch(/\bZCTA\b/);
    }
    for (const city of ['ashton-md', 'olney-md'] as const) {
      for (const service of ['additions', 'decks', 'outdoor-living'] as const) {
        const text = entryStrings(CONTENT[`${service}-${city}`]).join('\n');
        expect(text).toMatch(/census designated place/i);
        expect(text).toMatch(/not an incorporated town/i);
        expect(text).not.toMatch(/town median/i);
      }
    }
    const reston = entryStrings(CONTENT['additions-reston-va']).join('\n');
    expect(reston).toMatch(/\$642,000/);
    expect(reston).toMatch(/17,395/);
    expect(reston).not.toMatch(/ZIP median|town median|census place|ZIP Code Tabulation Area/i);
  });

  it('keeps the fast-track clock on the guide and the deck-office clock on the Olney deck page', () => {
    const guide = getPostBySlug('montgomery-county-residential-fast-track-review');
    const guideText = `${guide?.answer ?? ''}\n${guide?.content ?? ''}`;
    expect(guideText).toMatch(/one to two business days/i);
    expect(guideText).toMatch(/four weeks/i);
    expect(guideText).not.toMatch(/few hours|17 days|three to five days/i);
    const ashtonAddition = entryStrings(CONTENT['additions-ashton-md']).join('\n');
    expect(ashtonAddition).toMatch(/outside the residential fast-track list/i);
    expect(ashtonAddition).not.toMatch(/one to two business days|few hours|17 days/i);
    const olneyDeck = entryStrings(CONTENT['decks-olney-md']).join('\n');
    expect(olneyDeck).toMatch(/few hours/i);
    expect(olneyDeck).toMatch(/17 days/i);
    expect(olneyDeck).toMatch(/not a promise of a few hours/i);
  });

  it('does not repeat a sentence from these pages, earlier combos, or blog posts', () => {
    const splitSentences = (text: string) =>
      text
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.replace(/\s+/g, ' ').trim())
        .filter((sentence) => sentence.length >= 40);

    const fresh = new Map<string, string>();
    const dupes: string[] = [];
    const take = (sentence: string, key: string) => {
      const prior = fresh.get(sentence);
      if (prior) dupes.push(`${key} repeats ${prior}: ${sentence}`);
      else fresh.set(sentence, key);
    };
    for (const [service, city] of PAGES) {
      const key = `${service}-${city}`;
      for (const sentence of splitSentences(entryStrings(CONTENT[key as keyof typeof CONTENT]).join(' '))) {
        take(sentence, key);
      }
    }
    const guide = getPostBySlug('montgomery-county-residential-fast-track-review');
    for (const sentence of splitSentences(
      [guide?.title, guide?.excerpt, guide?.answer, guide?.content].filter(Boolean).join(' ')
    )) {
      take(sentence, 'montgomery-county-residential-fast-track-review');
    }

    for (const [key, entry] of Object.entries(CONTENT)) {
      if (PAGES.some(([service, city]) => key === `${service}-${city}`)) continue;
      for (const sentence of splitSentences(entryStrings(entry).join(' '))) {
        if (fresh.has(sentence)) dupes.push(`${fresh.get(sentence)} also in ${key}: ${sentence}`);
      }
    }
    for (const post of getAllPosts()) {
      if (post.slug === 'montgomery-county-residential-fast-track-review') continue;
      const full = getPostBySlug(post.slug);
      const text = [full?.title, full?.excerpt, full?.answer, full?.content].filter(Boolean).join(' ');
      for (const sentence of splitSentences(text)) {
        if (fresh.has(sentence)) {
          dupes.push(`${fresh.get(sentence)} also in blog ${post.slug}: ${sentence}`);
        }
      }
    }
    expect(dupes).toEqual([]);
  });
});

describe('REA-3011 round 19 Reston, Woodbine, and eight ranked gaps', () => {
  const PAGES = [
    ['decks', 'reston-va', 'Decks in Reston, VA'],
    ['outdoor-living', 'reston-va', 'Outdoor Living in Reston, VA'],
    ['additions', 'rockville-md', 'Home Additions in Rockville, MD'],
    ['decks', 'annandale-va', 'Decks in Annandale, VA'],
    ['additions', 'takoma-park-md', 'Home Additions in Takoma Park, MD'],
    ['additions', 'colesville-md', 'Home Additions in Colesville, MD'],
    ['additions', 'columbia-md', 'Home Additions in Columbia, MD'],
    ['decks', 'kensington-md', 'Decks in Kensington, MD'],
    ['decks', 'dickerson-md', 'Decks in Dickerson, MD'],
    ['decks', 'woodbine-md', 'Decks in Woodbine, MD'],
    ['outdoor-living', 'woodbine-md', 'Outdoor Living in Woodbine, MD'],
    ['additions', 'woodbine-md', 'Home Additions in Woodbine, MD'],
  ] as const;

  function entryStrings(entry: (typeof CONTENT)[keyof typeof CONTENT]) {
    return [
      entry?.h1,
      entry?.metaTitle,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ...(entry?.sections ?? []).flatMap((section) => [
        section.title,
        ...section.paragraphs,
        ...(section.links ?? []).map((link) => link.label),
      ]),
    ].filter((part): part is string => Boolean(part));
  }

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.metaDescription!.length).toBeLessThanOrEqual(160);
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = entryStrings(entry).join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|\blicense\b|inspiration|\bstock\b|estimate fee|\bminutes?\b|\bmiles?\b|veteran-owned|brambleton|separately licensed|—|\bACS\b|\bCDP\b|\bZCTA\b|Summit|Amazon/i
    );
    expect(body).not.toMatch(/\d{10}/);
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  it('does not clone the 12 openings and gives each a unique metaTitle', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const titles = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`]!;
      const serviceTitle = SERVICES.find((item) => item.slug === service)!.title;
      const area = ALL_SERVICE_AREAS.find((item) => item.slug === city)!;
      expect(entry.metaTitle).toBeTruthy();
      expect(entry.metaTitle).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
      expect(entry.metaTitle!.length).toBeLessThanOrEqual(TITLE_MAX);
      return entry.metaTitle;
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('publishes the 12 keys and adds no retired combo', () => {
    expect(PAGES).toHaveLength(12);
    // SEO round 13 raises the published total from 335 to 345.
    expect(Object.keys(CONTENT)).toHaveLength(349);
    for (const [service, city] of PAGES) {
      expect(CONTENT).toHaveProperty(`${service}-${city}`);
    }
    expect(CONTENT).not.toHaveProperty('additions-brambleton-va');
    expect(CONTENT).not.toHaveProperty('kitchens-hagerstown-md');
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-burke-va');
  });

  it('keeps Reston housing on the addition page and pergola facts off the deck page', () => {
    const deck = entryStrings(CONTENT['decks-reston-va']).join('\n');
    const pergola = entryStrings(CONTENT['outdoor-living-reston-va']).join('\n');
    expect(deck).toMatch(/Fast Track/);
    expect(deck).toMatch(/under 2,500 square feet/);
    expect(deck).toMatch(/association management/);
    expect(deck).not.toMatch(/\$642,000|Reston Association|256 square feet/);
    expect(pergola).toMatch(/256 square feet/);
    expect(pergola).toMatch(/one building permit/);
    expect(pergola).not.toMatch(/Fast Track|Reston Association|\$642,000|under 2,500/);
  });

  it('keeps Kensington town-first and leaves the ZIP median off the deck page', () => {
    const text = entryStrings(CONTENT['decks-kensington-md']).join('\n');
    expect(text).toMatch(/town approval before the Montgomery County application/);
    expect(text).toMatch(/\$943,500/);
    expect(text).not.toMatch(/3710 Mitchell|\$781,500|county permit prior to city approval|20895/);
  });

  it('does not invent a county-only sentence for Colesville or Dickerson', () => {
    const colesville = entryStrings(CONTENT['additions-colesville-md']).join('\n');
    const dickerson = entryStrings(CONTENT['decks-dickerson-md']).join('\n');
    expect(colesville).not.toMatch(/county only/i);
    expect(colesville).toMatch(/census designated place/);
    expect(colesville).toMatch(/not a town median/);
    expect(colesville).toMatch(/70 square feet/);
    expect(colesville).not.toMatch(/radon|Appendix AF/);
    expect(dickerson).not.toMatch(/county only/i);
    expect(dickerson).toMatch(/supported by footings/);
    expect(dickerson).toMatch(/ZIP Code Tabulation Area 20842/);
    expect(dickerson).toMatch(/not a town median/);
    expect(dickerson).not.toMatch(/regardless of height|Wheaton|WSSC/);
  });

  it('states the Woodbine split parcel by parcel and does not let the ZIP pick the office', () => {
    for (const service of ['decks', 'outdoor-living', 'additions'] as const) {
      const text = entryStrings(CONTENT[`${service}-woodbine-md`]).join('\n');
      expect(text).toMatch(/Howard County DILP/);
      expect(text).toMatch(/Carroll County Permits and Inspections/);
      expect(text).not.toMatch(/Howard (County )?DILP covers Woodbine/i);
      expect(text).not.toMatch(/Carroll (County )?covers Woodbine/i);
      expect(text).not.toMatch(/\b1797\b/);
    }
    const deck = entryStrings(CONTENT['decks-woodbine-md']).join('\n');
    const outdoor = entryStrings(CONTENT['outdoor-living-woodbine-md']).join('\n');
    const addition = entryStrings(CONTENT['additions-woodbine-md']).join('\n');
    expect(deck).toMatch(/8:00 a\.m\. to 4:30 p\.m\./);
    expect(deck).toMatch(/\$735,600/);
    expect(deck).toMatch(/not a town median/);
    expect(outdoor).not.toMatch(/8:00 a\.m\. to 4:30 p\.m\./);
    expect(outdoor).not.toMatch(/\$735,600/);
    expect(outdoor).toMatch(/shed roof/);
    expect(outdoor).toMatch(/gable roof/);
    expect(addition).toMatch(/roadside-tree/);
    expect(addition).not.toMatch(/\$735,600|8:00 a\.m\. to 4:30 p\.m\./);
    expect(addition).not.toMatch(/above grade only/);
  });

  it('does not repeat a sentence from these round 19 pages or from any earlier combo', () => {
    const splitSentences = (text: string) =>
      text
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.replace(/\s+/g, ' ').trim())
        .filter((sentence) => sentence.length >= 40);

    const fresh = new Map<string, string>();
    const dupes: string[] = [];
    for (const [service, city] of PAGES) {
      const key = `${service}-${city}`;
      for (const sentence of splitSentences(entryStrings(CONTENT[key as keyof typeof CONTENT]).join(' '))) {
        const prior = fresh.get(sentence);
        if (prior) dupes.push(`${key} repeats ${prior}: ${sentence}`);
        else fresh.set(sentence, key);
      }
    }

    for (const [key, entry] of Object.entries(CONTENT)) {
      if (PAGES.some(([service, city]) => key === `${service}-${city}`)) continue;
      for (const sentence of splitSentences(entryStrings(entry).join(' '))) {
        if (fresh.has(sentence)) dupes.push(`${fresh.get(sentence)} also in ${key}: ${sentence}`);
      }
    }
    expect(dupes).toEqual([]);
  });
});

describe('REA-3023 round 20 additions, decks, and outdoor-living gaps', () => {
  const PAGES = [
    ['additions', 'mount-airy-md', 'Home Additions in Mount Airy, MD'],
    ['decks', 'haymarket-va', 'Decks in Haymarket, VA'],
    ['decks', 'rockville-md', 'Decks in Rockville, MD'],
    ['additions', 'frederick-md', 'Home Additions in Frederick, MD'],
    ['additions', 'laytonsville-md', 'Home Additions in Laytonsville, MD'],
    ['decks', 'brookeville-md', 'Decks in Brookeville, MD'],
    ['additions', 'round-hill-va', 'Home Additions in Round Hill, VA'],
    ['decks', 'lovettsville-va', 'Decks in Lovettsville, VA'],
    ['decks', 'myersville-md', 'Decks in Myersville, MD'],
    ['outdoor-living', 'brunswick-md', 'Outdoor Living in Brunswick, MD'],
    ['additions', 'kensington-md', 'Home Additions in Kensington, MD'],
    ['outdoor-living', 'aldie-va', 'Outdoor Living in Aldie, VA'],
  ] as const;

  function entryStrings(entry: (typeof CONTENT)[keyof typeof CONTENT]) {
    return [
      entry?.h1,
      entry?.metaTitle,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ...(entry?.sections ?? []).flatMap((section) => [
        section.title,
        ...section.paragraphs,
        ...(section.links ?? []).map((link) => link.label),
      ]),
    ].filter((part): part is string => Boolean(part));
  }

  it.each(PAGES)('%s-%s uses the exact H1, FAQs, and town-tagged photos', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.metaDescription!.length).toBeLessThanOrEqual(160);
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = entryStrings(entry).join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|\blicense\b|inspiration|\bstock\b|estimate fee|\bminutes?\b|\bmiles?\b|veteran-owned|brambleton|separately licensed|—|\bACS\b|\bCDP\b|\bZCTA\b|Summit|Amazon/i
    );
    expect(body).not.toMatch(/\d{10}/);
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  it('does not clone the 12 openings and gives each a unique metaTitle', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const titles = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`]!;
      const serviceTitle = SERVICES.find((item) => item.slug === service)!.title;
      const area = ALL_SERVICE_AREAS.find((item) => item.slug === city)!;
      expect(entry.metaTitle).toBeTruthy();
      expect(entry.metaTitle).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
      expect(entry.metaTitle!.length).toBeLessThanOrEqual(TITLE_MAX);
      return entry.metaTitle;
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('publishes the 12 keys, keeps the content count at 349, and adds no retired combo', () => {
    expect(PAGES).toHaveLength(12);
    expect(Object.keys(CONTENT)).toHaveLength(349);
    for (const [service, city] of PAGES) {
      expect(CONTENT).toHaveProperty(`${service}-${city}`);
    }
    expect(CONTENT).not.toHaveProperty('additions-brambleton-va');
    expect(CONTENT).not.toHaveProperty('kitchens-hagerstown-md');
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-burke-va');
    expect(CONTENT).not.toHaveProperty('decks-round-hill-va');
  });

  it('leaves the Mount Airy permit conflict open', () => {
    const text = entryStrings(CONTENT['additions-mount-airy-md']).join('\n');
    expect(text).toMatch(/Carroll County Bureau of Permits and Inspections/);
    expect(text).toMatch(/Frederick County side of the town/);
    expect(text).toMatch(/outside the building permits that county processes/);
    expect(text).toMatch(/not the last word/);
    expect(text).not.toMatch(/town issues the building permit/i);
    expect(text).not.toMatch(/Frederick County issues/i);
    expect(text).not.toMatch(/Carroll County covers Mount Airy/i);
    expect(text).not.toMatch(/handle their own building permits/);
  });

  it('keeps Haymarket and Lovettsville on a confirmed town parcel and leaves Lovettsville fees off', () => {
    const haymarket = entryStrings(CONTENT['decks-haymarket-va']).join('\n');
    const lovettsville = entryStrings(CONTENT['decks-lovettsville-va']).join('\n');
    expect(haymarket).toMatch(/confirms the parcel is inside the town/);
    expect(haymarket).toMatch(/16\.5 inches/);
    expect(haymarket).toMatch(/10:30 in the morning/);
    expect(haymarket).toMatch(/January 15, 2018/);
    expect(haymarket).toMatch(/ePortal/);
    expect(haymarket).not.toMatch(/custom deck.{0,40}same day/i);
    expect(lovettsville).toMatch(/confirms the parcel is inside the town/);
    expect(lovettsville).toMatch(/No Lovettsville form name, counter hour, or staff name is stated/);
    expect(lovettsville).not.toMatch(/\$/);
    expect(lovettsville).not.toMatch(/hot tub|gazebo|screened porch/i);
  });

  it('sends a Rockville deck to the city and keeps the two code dates apart', () => {
    const text = entryStrings(CONTENT['decks-rockville-md']).join('\n');
    expect(text).toMatch(/address finder/);
    expect(text).toMatch(/MGO Connect/);
    expect(text).toMatch(/May 29, 2024/);
    expect(text).toMatch(/December 1, 2024/);
    expect(text).toMatch(/not sent to the county permitting department/);
    expect(text).toMatch(/not named on the eligible list/);
    expect(text).not.toMatch(/NGBS|Department of Permitting Services/);
  });

  it('keeps a Frederick addition off the county counter and off one-stop', () => {
    const text = entryStrings(CONTENT['additions-frederick-md']).join('\n');
    expect(text).toMatch(/Residential Addition/);
    expect(text).toMatch(/140 West Patrick Street/);
    expect(text).toMatch(/December 31, 2025/);
    expect(text).toMatch(/January 1, 2026/);
    expect(text).toMatch(/does not use that counter/);
    expect(text).not.toMatch(/Frederick County Permits|Mount Airy|development impact/i);
  });

  it('routes Laytonsville, Brookeville, and Kensington by the parcel, not the mailing name', () => {
    const laytonsville = entryStrings(CONTENT['additions-laytonsville-md']).join('\n');
    const brookeville = entryStrings(CONTENT['decks-brookeville-md']).join('\n');
    const kensington = entryStrings(CONTENT['additions-kensington-md']).join('\n');
    expect(laytonsville).toMatch(/\$1,500/);
    expect(laytonsville).toMatch(/before the county application/);
    expect(laytonsville).not.toMatch(/Brookeville|Kensington|unincorporated|fast-track/i);
    expect(brookeville).toMatch(/High Street/);
    expect(brookeville).toMatch(/South Street/);
    expect(brookeville).toMatch(/60 acres/);
    expect(brookeville).toMatch(/135 residents/);
    expect(brookeville).toMatch(/footings/);
    expect(brookeville).not.toMatch(/census|one to two business days|few hours|17 days/i);
    expect(kensington).toMatch(/20895/);
    expect(kensington).toMatch(/before the county application/);
    expect(kensington).not.toMatch(/\$1,500|High Street|Brookeville|Barnesville|Takoma Park|\d{3}-\d{3}-\d{4}/);
  });

  it('splits the Loudoun facts across Round Hill, Lovettsville, and Aldie', () => {
    const roundHill = entryStrings(CONTENT['additions-round-hill-va']).join('\n');
    const lovettsville = entryStrings(CONTENT['decks-lovettsville-va']).join('\n');
    const aldie = entryStrings(CONTENT['outdoor-living-aldie-va']).join('\n');
    expect(roundHill).toMatch(/square footage added to the house/);
    expect(roundHill).toMatch(/October 1, 2025/);
    expect(roundHill).toMatch(/outside the incorporated towns/);
    expect(roundHill).not.toMatch(/screened porch|Middleburg|typical deck/i);
    expect(lovettsville).not.toMatch(/outside the incorporated towns/);
    expect(aldie).toMatch(/unincorporated/);
    expect(aldie).toMatch(/screened porch as a residential addition/);
    expect(aldie).toMatch(/gazebo/);
    expect(aldie).toMatch(/does not pull the electrical permit/);
    expect(aldie).not.toMatch(/Town of Aldie|Middleburg|Hamilton|town zoning permit that has already been approved/i);
  });

  it('gives Myersville the county exception and Brunswick the porch checklist', () => {
    const myersville = entryStrings(CONTENT['decks-myersville-md']).join('\n');
    const brunswick = entryStrings(CONTENT['outdoor-living-brunswick-md']).join('\n');
    expect(myersville).toMatch(/excepts the City of Frederick and Mount Airy/);
    expect(myersville).toMatch(/forest conservation/);
    expect(myersville).toMatch(/deck checklist/);
    expect(myersville).toMatch(/one business day/);
    expect(myersville).not.toMatch(/Carroll/);
    expect(brunswick).toMatch(/811 West Potomac Street/);
    expect(brunswick).toMatch(/covered or screened porch/);
    expect(brunswick).toMatch(/8 until 4:30/);
    expect(brunswick).toMatch(/modification, an alteration, or a change in the use/);
    expect(brunswick).not.toMatch(/forest conservation|excepts the City of Frederick|census designated place/i);
  });

  it('does not repeat a sentence from these pages or from any earlier combo', () => {
    const splitSentences = (text: string) =>
      text
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.replace(/\s+/g, ' ').trim())
        .filter((sentence) => sentence.length >= 40);

    const fresh = new Map<string, string>();
    const dupes: string[] = [];
    for (const [service, city] of PAGES) {
      const key = `${service}-${city}`;
      for (const sentence of splitSentences(entryStrings(CONTENT[key as keyof typeof CONTENT]).join(' '))) {
        const prior = fresh.get(sentence);
        if (prior) dupes.push(`${key} repeats ${prior}: ${sentence}`);
        else fresh.set(sentence, key);
      }
    }

    for (const [key, entry] of Object.entries(CONTENT)) {
      if (PAGES.some(([service, city]) => key === `${service}-${city}`)) continue;
      for (const sentence of splitSentences(entryStrings(entry).join(' '))) {
        if (fresh.has(sentence)) dupes.push(`${fresh.get(sentence)} also in ${key}: ${sentence}`);
      }
    }
    expect(dupes).toEqual([]);
  });
});

describe('SEO round 13 pair adds and ten service pages', () => {
  const PAGES = [
    ['additions', 'annandale-va', 'Home Additions in Annandale, VA'],
    ['outdoor-living', 'annandale-va', 'Outdoor Living in Annandale, VA'],
    ['additions', 'springfield-va', 'Home Additions in Springfield, VA'],
    ['decks', 'springfield-va', 'Decks in Springfield, VA'],
    ['kitchens', 'aldie-va', 'Kitchen Remodeling in Aldie, VA'],
    ['additions', 'upperville-va', 'Home Additions in Upperville, VA'],
    ['decks', 'the-plains-va', 'Decks in The Plains, VA'],
    ['outdoor-living', 'kensington-md', 'Outdoor Living in Kensington, MD'],
    ['decks', 'columbia-md', 'Decks in Columbia, MD'],
    ['additions', 'haymarket-va', 'Home Additions in Haymarket, VA'],
  ] as const;

  function entryStrings(entry: (typeof CONTENT)[keyof typeof CONTENT]) {
    return [
      entry?.h1,
      entry?.metaTitle,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ...(entry?.sections ?? []).flatMap((section) => [
        section.title,
        ...section.paragraphs,
        ...(section.links ?? []).map((link) => link.label),
      ]),
    ].filter((part): part is string => Boolean(part));
  }

  it.each(PAGES)('%s-%s publishes the new key', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.metaDescription!.length).toBeLessThanOrEqual(160);
    expect(entry?.paragraphs.length).toBe(3);
    expect(entry?.faqs?.length).toBe(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = entryStrings(entry).join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|\blicense\b|inspiration|\bstock\b|estimate fee|\bminutes?\b|\bmiles?\b|veteran-owned|brambleton|separately licensed|—|\bACS\b|\bCDP\b|\bZCTA\b|Summit|Amazon/i
    );
    expect(body).not.toMatch(/\d{10}/);
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).toMatch(/parcel/i);
  });

  it('publishes ten new keys and raises the content count to 349', () => {
    expect(PAGES).toHaveLength(10);
    expect(Object.keys(CONTENT)).toHaveLength(349);
    for (const [service, city] of PAGES) {
      expect(CONTENT).toHaveProperty(`${service}-${city}`);
    }
  });

  it('does not clone the 10 openings and gives each a unique metaTitle', () => {
    const openings = PAGES.map(([service, city]) =>
      CONTENT[`${service}-${city}`]!.paragraphs[0].slice(0, 90)
    );
    expect(new Set(openings).size).toBe(PAGES.length);
    const titles = PAGES.map(([service, city]) => {
      const entry = CONTENT[`${service}-${city}`]!;
      const serviceTitle = SERVICES.find((item) => item.slug === service)!.title;
      const area = ALL_SERVICE_AREAS.find((item) => item.slug === city)!;
      expect(entry.metaTitle).toBeTruthy();
      expect(entry.metaTitle).not.toBe(defaultComboTitle(serviceTitle, formatAreaPlace(area)));
      expect(entry.metaTitle!.length).toBeLessThanOrEqual(TITLE_MAX);
      return entry.metaTitle;
    });
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('does not repeat a new sentence inside these ten pages or on an earlier combo', () => {
    const splitSentences = (text: string) =>
      text
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.replace(/\s+/g, ' ').trim())
        .filter((sentence) => sentence.length >= 40);
    const fresh = new Map<string, string>();
    const dupes: string[] = [];
    for (const [service, city] of PAGES) {
      const key = `${service}-${city}`;
      for (const sentence of splitSentences(entryStrings(CONTENT[key as keyof typeof CONTENT]).join(' '))) {
        const prior = fresh.get(sentence);
        if (prior) dupes.push(`${key} repeats ${prior}: ${sentence}`);
        else fresh.set(sentence, key);
      }
    }
    for (const [key, entry] of Object.entries(CONTENT)) {
      if (PAGES.some(([service, city]) => key === `${service}-${city}`)) continue;
      for (const sentence of splitSentences(entryStrings(entry).join(' '))) {
        if (fresh.has(sentence)) dupes.push(`${fresh.get(sentence)} also in ${key}: ${sentence}`);
      }
    }
    expect(dupes).toEqual([]);
  });

  it('keeps pair-add sentences on the page and does not raise older FAQ caps', () => {
    const pages = [
      ['basements', 'marriottsville-md', 'not automatically a Howard County permit'],
      ['basements', 'ellicott-city-md', 'the online interior-alteration form for a finished lower level'],
      ['kitchens', 'annandale-va', 'a kitchen that stays inside the walls already there'],
      ['bathrooms', 'annandale-va', 'that plumbing permit is a follow-on record'],
      ['kitchens', 'springfield-va', 'not on the county list of towns that must add a separate town approval'],
      ['bathrooms', 'springfield-va', 'a condo bath in Springfield is not started on the residential addition form'],
      ['additions', 'mclean-va', 'floodplains and Resource Protection Areas'],
      ['additions', 'great-falls-va', 'Residential Use Permit'],
      ['outdoor-living', 'potomac-md', 'skips that plan when the lot is at least fifteen thousand square feet'],
      ['outdoor-living', 'bethesda-md', 'sends a yellow notification sign'],
    ] as const;
    const forbidden =
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|separately licensed/i;
    for (const [service, city, needle] of pages) {
      const entry = CONTENT[`${service}-${city}`];
      expect(entry?.faqs?.length, `${service}-${city}`).toBeLessThanOrEqual(3);
      const body = entryStrings(entry).join('\n');
      expect(body, `${service}-${city}`).toContain(needle);
      const sentence = body.split('\n').find((line) => line.includes(needle)) ?? '';
      expect(sentence, `${service}-${city}`).not.toMatch(forbidden);
    }
  });
});

describe('REA-2630 round 15 Highland and Dayton', () => {
  const PAGES = [
    ['kitchens', 'highland-md', 'Kitchen Remodeling in Highland, MD'],
    ['bathrooms', 'highland-md', 'Bathroom Remodeling in Highland, MD'],
    ['kitchens', 'dayton-md', 'Kitchen Remodeling in Dayton, MD'],
    ['bathrooms', 'dayton-md', 'Bathroom Remodeling in Dayton, MD'],
  ] as const;
  const AREAS = ['highland-md', 'dayton-md'] as const;

  it('attributes both ZIP lookups to the source named in the source table', () => {
    const sourceTable = fs.readFileSync(nodePath.join(process.cwd(), 'docs/seo-round-15-source-table.md'), 'utf8');
    for (const [city, place, zip] of [
      ['highland-md', 'Highland', '20777'],
      ['dayton-md', 'Dayton', '21036'],
    ] as const) {
      const sentence = `The Zippopotam.us ZIP lookup checked here returns ${place}, Maryland for ${zip}.`;
      expect(CITY_DATA[city].description, city).toContain(sentence);
      expect(sourceTable, city).toContain(`| ${sentence} | https://api.zippopotam.us/us/${zip} |`);
    }
  });

  it('limits Howard County permit and code advice to confirmed parcels on every Highland and Dayton page', () => {
    for (const city of AREAS) {
      expect(CITY_DATA[city].description, city).toContain('For a confirmed Howard County parcel');
      expect(CITY_DATA[city].faqs?.[0]?.answer, city).toContain('For a confirmed Howard County parcel');
      for (const service of ['kitchens', 'bathrooms'] as const) {
        const entry = CONTENT[`${service}-${city}`];
        expect(entry?.faqs, `${service}-${city}`).toHaveLength(2);
        for (const faq of entry?.faqs ?? []) {
          expect(faq.answer, `${service}-${city}: ${faq.question}`).toMatch(/^For a confirmed Howard County parcel/);
        }
      }
    }
  });

  it.each(PAGES)('%s-%s uses the exact H1 and a free site-walk estimate', (service, city, h1) => {
    const entry = CONTENT[`${service}-${city}`];
    expect(entry?.h1).toBe(h1);
    expect(entry?.metaDescription?.toLowerCase()).toContain(h1.toLowerCase());
    expect(entry?.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(entry?.paragraphs.length).toBeLessThanOrEqual(4);
    expect(entry?.faqs?.length).toBeGreaterThanOrEqual(2);
    expect(entry?.faqs?.length).toBeLessThanOrEqual(3);
    expect(entry?.townTaggedPhotosOnly).toBe(true);
    expect(serviceHrefForArea(service, city)).toBe(`/services/${service}/${city}`);
    const body = [
      entry?.h1,
      entry?.metaDescription,
      ...(entry?.paragraphs ?? []),
      ...(entry?.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
    ].join('\n');
    expect(body).not.toMatch(
      /this page|tagged to|in the gallery|no photo is shown|we do not publish|WV062432|2705198604|MHIC|maryland license|inspiration|veteran-owned|brambleton|separately licensed|—/i
    );
    expect(body).toMatch(/free written estimate after a site walk/i);
    expect(body).not.toMatch(/\bdrive\b|minutes on|I-70|I-81/i);
  });

  it('publishes the two area pages and leaves basements and retired combos alone', () => {
    for (const slug of AREAS) {
      expect(CITY_DATA[slug]?.seoH1).toBeTruthy();
      expect(CITY_DATA[slug]?.nearbySlugs?.length).toBeGreaterThan(0);
      for (const near of CITY_DATA[slug]?.nearbySlugs ?? []) {
        expect(ALL_SERVICE_AREAS.some((area) => area.slug === near), near).toBe(true);
      }
      expect(CONTENT).not.toHaveProperty(`basements-${slug}`);
      expect(CONTENT).not.toHaveProperty(`additions-${slug}`);
      expect(CONTENT).not.toHaveProperty(`decks-${slug}`);
      expect(CONTENT).not.toHaveProperty(`outdoor-living-${slug}`);
    }
    expect(CONTENT).not.toHaveProperty('kitchens-brambleton-va');
    expect(CONTENT).not.toHaveProperty('bathrooms-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-middleburg-va');
    expect(CONTENT).not.toHaveProperty('basements-burke-va');
    expect(CONTENT).toHaveProperty('kitchens-clifton-va');
    expect(CONTENT).toHaveProperty('kitchens-fairfax-station-va');
    expect(COMBO_CITY_SLUGS).toContain('highland-md');
    expect(COMBO_CITY_SLUGS).toContain('dayton-md');
  });

  it('does not repeat a sentence on the new Highland and Dayton pages', () => {
    const own = new Map<string, string>();
    const dupes: string[] = [];
    const remember = (sentence: string, label: string) => {
      const previous = own.get(sentence);
      if (previous) dupes.push(`${previous} == ${label}: ${sentence.slice(0, 90)}`);
      else own.set(sentence, label);
    };
    for (const [service, city] of PAGES) {
      const entry = CONTENT[`${service}-${city}`]!;
      const blocks = [
        entry.h1,
        entry.metaTitle ?? '',
        entry.metaDescription,
        ...entry.paragraphs,
        ...(entry.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ];
      for (const block of blocks) {
        for (const sentence of splitCopySentences(block ?? '')) remember(sentence, `${service}-${city}`);
      }
    }
    for (const slug of AREAS) {
      const city = CITY_DATA[slug]!;
      const blocks = [
        city.seoTitle ?? '',
        city.seoH1 ?? '',
        city.seoDescription ?? '',
        city.description,
        ...(city.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
      ];
      for (const block of blocks) {
        for (const sentence of splitCopySentences(block ?? '')) remember(sentence, slug);
      }
    }
    for (const [key, entry] of Object.entries(CONTENT)) {
      if (PAGES.some(([service, city]) => key === `${service}-${city}`)) continue;
      if (!entry) continue;
      const blocks = [
        entry.h1 ?? '',
        entry.metaTitle ?? '',
        entry.metaDescription ?? '',
        ...entry.paragraphs,
        ...(entry.faqs ?? []).flatMap((faq) => [faq.question, faq.answer]),
        ...(entry.sections ?? []).flatMap((section) => section.paragraphs),
      ];
      for (const block of blocks) {
        for (const sentence of splitCopySentences(block ?? '')) {
          if (own.has(sentence)) dupes.push(`${own.get(sentence)} == ${key}: ${sentence.slice(0, 90)}`);
        }
      }
    }
    for (const [slug, city] of Object.entries(CITY_DATA)) {
      if ((AREAS as readonly string[]).includes(slug) || !city) continue;
      const blocks = [city.seoDescription ?? '', city.description, ...(city.faqs ?? []).flatMap((faq) => [faq.question, faq.answer])];
      for (const block of blocks) {
        for (const sentence of splitCopySentences(block ?? '')) {
          if (own.has(sentence)) dupes.push(`${own.get(sentence)} == city ${slug}: ${sentence.slice(0, 90)}`);
        }
      }
    }
    expect(dupes).toEqual([]);
  });
});
