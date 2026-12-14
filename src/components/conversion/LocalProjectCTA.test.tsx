import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackEstimateStep: vi.fn(),
  trackLead: vi.fn(),
}));

// The article body is an async server component; the CTA sits outside it.
vi.mock('next-mdx-remote/rsc', () => ({
  MDXRemote: () => <div data-testid="mdx-body" />,
}));

// Browser-only chrome (IntersectionObserver, scroll listeners).
vi.mock('@/components/blog/TableOfContents', () => ({ default: () => null }));
vi.mock('@/components/blog/ReadingProgressBar', () => ({ default: () => null }));

import fs from 'node:fs';
import PermitGuidePage from '@/app/permit-guides/[county]/page';
import GuideTemplate from '@/components/blog/GuideTemplate';
import EstimateCTACard from '@/components/blog/EstimateCTACard';
import { getAllPosts, getPostBySlug } from '@/lib/blog';
import { ALL_SERVICE_AREAS, BUSINESS, SERVICES, SOCIAL_PROOF, servicePillarHref } from '@/lib/constants';
import {
  LOCAL_CTA_FORM_HREF,
  localCtaForPermitGuide,
  localCtaForPost,
  type LocalProjectCtaData,
} from '@/lib/local-project-cta';
import { PERMIT_GUIDES } from '@/lib/permit-guides';
import { REVIEWS, REVIEW_DRAFTS } from '@/lib/reviews/data';
import { CONTENT } from '@/lib/service-city-content';

const TEL = `tel:${BUSINESS.phoneRaw}`;

/** Every route a contextual link is allowed to point at. */
const KNOWN_ROUTES = new Set<string>([
  '/services',
  ...SERVICES.map((s) => servicePillarHref(s.slug)),
  ...ALL_SERVICE_AREAS.map((a) => `/service-areas/${a.slug}`),
  ...Object.keys(CONTENT).map((key) => {
    const service = SERVICES.find((s) => key.startsWith(`${s.slug}-`))!;
    return `/services/${service.slug}/${key.slice(service.slug.length + 1)}`;
  }),
]);

const PUBLISHED_GOOGLE = new Map(
  REVIEWS.filter((r) => r.source === 'google' && r.verified).map((r) => [r.id, r]),
);

const AGGREGATE_LINE = `★ ${SOCIAL_PROOF.googleRating?.toFixed(1)} from ${SOCIAL_PROOF.googleReviewCount} Google reviews`;

function expectCta(container: HTMLElement, data: LocalProjectCtaData, label: string) {
  const blocks = container.querySelectorAll('[data-local-project-cta]');
  expect(blocks.length, `${label}: LocalProjectCTA count`).toBe(1);
  const cta = blocks[0];

  expect(cta.textContent, label).toContain(
    `Free site visit in ${data.areaLabel}`,
  );
  expect(cta.querySelector(`a[href="${TEL}"]`), `${label}: tel link`).toBeTruthy();
  expect(cta.querySelector(`a[href="${LOCAL_CTA_FORM_HREF}"]`), `${label}: form link`).toBeTruthy();

  for (const group of data.serviceGroups ?? []) {
    expect(group.links.length, group.place).toBeGreaterThan(0);
    for (const { href } of group.links) {
      expect(KNOWN_ROUTES.has(href), href).toBe(true);
      expect(cta.querySelector(`details a[href="${href}"]`), href).toBeTruthy();
    }
  }
  const context = cta.querySelector('a[data-local-cta-context]');
  const href = context?.getAttribute('href') ?? '';
  expect(KNOWN_ROUTES.has(href), `${label}: contextual link ${href}`).toBe(true);
  expect(context?.textContent?.trim(), label).toBeTruthy();

  const figure = cta.querySelector('figure[data-review-id]');
  const rating = cta.querySelector('[data-google-rating]');
  if (data.review) {
    // A matching review: the verbatim quote, and no aggregate line.
    const review = PUBLISHED_GOOGLE.get(figure?.getAttribute('data-review-id') ?? '');
    expect(review, `${label}: review is a published Google review`).toBe(data.review);
    expect(figure!.textContent, label).toContain(review!.quote);
    expect(figure!.textContent, label).toContain(review!.author);
    expect(figure!.textContent, label).toContain('Google review');
    if (review!.location) expect(figure!.textContent, label).toContain(review!.location);
    expect(rating, `${label}: no aggregate beside a quote`).toBeNull();
  } else {
    // No matching review: no quote at all, the verified Google rating instead.
    expect(figure, `${label}: no quote`).toBeNull();
    expect(cta.querySelector('blockquote'), `${label}: no quote`).toBeNull();
    expect(rating?.textContent?.replace(/\s+/g, ' ').trim(), label).toBe(AGGREGATE_LINE);
    expect(rating!.querySelector('a')?.getAttribute('href'), label).toBe(BUSINESS.social.google);
  }
  expect(cta.textContent, label).not.toMatch(/estimate fee|visit fee/i);
}

describe('LocalProjectCTA on permit guides', () => {
  it('renders once on every permit guide with a call link, the form link, a real page and a matching review or the rating line', async () => {
    expect(PERMIT_GUIDES.length).toBeGreaterThan(0);
    for (const guide of PERMIT_GUIDES) {
      const el = await PermitGuidePage({ params: Promise.resolve({ county: guide.slug }) });
      const { container, unmount } = render(el);
      expectCta(container, localCtaForPermitGuide(guide), guide.slug);

      // It sits directly after the answer block, ahead of the first section.
      const cta = container.querySelector('[data-local-project-cta]')!;
      const firstSection = container.querySelector('#who-issues')!;
      expect(
        cta.compareDocumentPosition(firstSection) & Node.DOCUMENT_POSITION_FOLLOWING,
        guide.slug,
      ).toBeTruthy();
      unmount();
    }
  });

  it('names the county and prefers a service page inside it', () => {
    const loudoun = localCtaForPermitGuide(PERMIT_GUIDES.find((g) => g.slug === 'loudoun-county-va')!);
    expect(loudoun.areaLabel).toBe('Loudoun County');
    expect(loudoun.contextLink.href).toMatch(/^\/services\/[a-z-]+\/loudoun-county-va$/);
  });
});

describe('LocalProjectCTA on blog posts', () => {
  const posts = getAllPosts();

  it('covers every post file through GuideTemplate', () => {
    const files = fs.readdirSync('content/blog').filter((f) => f.endsWith('.md'));
    expect(posts.length).toBe(files.length);
    // /blog/[slug] has one template. A second one would bypass the CTA.
    const page = fs.readFileSync('src/app/blog/[slug]/page.tsx', 'utf8');
    expect(page).toContain('return <GuideTemplate post={post} />');
  });

  it('renders once on every post with a call link, the form link, a real page and a matching review or the rating line', () => {
    for (const meta of posts) {
      const post = getPostBySlug(meta.slug)!;
      const { container, unmount } = render(<GuideTemplate post={post} />);
      const data = localCtaForPost(post);
      expectCta(container, data, post.slug);
      if (post.typeSlug === 'permit-guide') {
        expect(data.serviceGroups?.length, post.slug).toBeGreaterThan(0);
      }

      // Above the article body, so it is the first CTA a reader meets.
      const cta = container.querySelector('[data-local-project-cta]')!;
      const body = container.querySelector('[data-testid="mdx-body"]')!;
      expect(
        cta.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING,
        post.slug,
      ).toBeTruthy();
      unmount();
    }
  });

  it('matches posts to the service and place they are about', () => {
    const link = (slug: string) => localCtaForPost({ slug }).contextLink.href;
    expect(link('asphalt-vs-concrete-vs-tar-and-chip-driveways-eastern-panhandle-2026')).toBe('/paving');
    expect(link('kitchen-remodel-cost-loudoun-county-2026')).toBe('/services/kitchens/loudoun-county-va');
    expect(link('deck-cost-per-square-foot-eastern-panhandle-2026')).toBe('/services/decks/martinsburg-wv');
    expect(link('bathroom-remodel-cost-frederick-md-2026')).toBe('/services/bathrooms/frederick-md');
  });
});

describe('review integrity', () => {
  const post = (slug: string) => localCtaForPost({ slug });
  const guide = (slug: string) => localCtaForPermitGuide(PERMIT_GUIDES.find((g) => g.slug === slug)!);

  it('reads the aggregate line from the verified Google profile numbers', () => {
    expect(AGGREGATE_LINE).toBe('★ 5.0 from 7 Google reviews');
  });

  it('shows the matching review on a page about the same kind of work', () => {
    expect(post('deck-cost-per-square-foot-eastern-panhandle-2026').review?.serviceSlug).toBe('decks');
    expect(post('bathroom-remodel-cost-frederick-md-2026').review?.serviceSlug).toBe('bathrooms');
    // Interior family: a kitchen page may show the bathroom remodel review.
    expect(post('kitchen-remodel-cost-loudoun-county-2026').review?.serviceSlug).toBe('bathrooms');
    // A review from one of the page's own towns comes first.
    expect(guide('frederick-county-va').review?.citySlug).toBe('winchester-va');
    expect(guide('fairfax-county-va').review?.citySlug).toBe('springfield-va');
  });

  it('shows no quote where no review matches the kind of work', () => {
    for (const slug of [
      'roof-replacement-cost-eastern-panhandle-2026',
      'asphalt-vs-concrete-vs-tar-and-chip-driveways-eastern-panhandle-2026',
      'siding-stone-exterior-curb-appeal-wv-md-va-2026',
      'handyman-pricing-eastern-panhandle-2026',
      'home-addition-cost-loudoun-county-2026',
      'loudoun-county-permits-hoa-guide-2026',
    ]) {
      expect(post(slug).review, slug).toBeNull();
    }
  });

  it('never shows a draft, first-party or Thumbtack review, or one from another kind of work', () => {
    const interior = new Set(['kitchens', 'bathrooms', 'basements', 'remodeling']);
    const outdoor = new Set(['decks', 'outdoor-living', 'stairs']);
    const all = [
      ...PERMIT_GUIDES.map((g) => localCtaForPermitGuide(g)),
      ...getAllPosts().map((p) => localCtaForPost(p)),
    ];
    for (const { review, contextLink } of all) {
      if (!review) continue;
      expect(review.source).toBe('google');
      expect(review.verified).toBe(true);
      expect(REVIEWS).toContain(review);
      expect(REVIEW_DRAFTS.find((r) => r.id === review.id)?.quote).toBe(review.quote);
      const pageService = contextLink.href.match(/^\/services\/([a-z-]+)/)?.[1] ?? '';
      const family = interior.has(pageService) ? interior : outdoor.has(pageService) ? outdoor : null;
      expect(family?.has(review.serviceSlug ?? ''), `${contextLink.href} ← ${review.id}`).toBe(true);
    }
  });
});

describe('phone links on the article CTAs', () => {
  it('EstimateCTACard carries a call link next to the form button', () => {
    const { container } = render(<EstimateCTACard />);
    expect(container.querySelector(`a[href="${TEL}"]`)?.textContent).toContain(BUSINESS.phone);
    expect(container.querySelector('a[href="/contact#estimate"]')).toBeTruthy();
  });

  it('StickyInArticleCTA renders its call link through PhoneLink', () => {
    const source = fs.readFileSync('src/components/blog/StickyInArticleCTA.tsx', 'utf8');
    expect(source).toMatch(/<PhoneLink\s+location="guide_sticky"/);
    expect(source).not.toContain('tel:');
  });
});

describe('blog content links', () => {
  it('has no outbound HomeAdvisor links', () => {
    for (const file of fs.readdirSync('content/blog')) {
      expect(fs.readFileSync(`content/blog/${file}`, 'utf8'), file).not.toMatch(/homeadvisor\.com/i);
    }
  });

  it('links the driveway comparison to the paving page in the body', () => {
    const post = getPostBySlug('asphalt-vs-concrete-vs-tar-and-chip-driveways-eastern-panhandle-2026')!;
    const firstHalf = post.content.slice(0, Math.floor(post.content.length / 2));
    expect(firstHalf).toContain('](/paving)');
  });
});
