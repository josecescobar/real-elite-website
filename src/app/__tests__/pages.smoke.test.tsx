/**
 * Page-level smoke tests: verify every page renders without crashing.
 *
 * These do NOT test visual output — they catch broken imports, missing
 * data, and runtime errors that would cause a 500 in production.
 */
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { Metadata } from 'next';

/* ------------------------------------------------------------------ */
/*  Global mocks for Next.js / third-party modules                    */
/* ------------------------------------------------------------------ */

vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: { src: string; alt: string; [k: string]: unknown }) => (
    <img src={src} alt={alt} {...props} />
  ),
}));

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  notFound: vi.fn(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

// Keep all lucide-react icon exports as lightweight stubs
vi.mock('lucide-react', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  const mocked: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(actual)) {
    if (typeof val === 'object' || typeof val === 'function') {
      mocked[key] = (props: Record<string, unknown>) => <svg data-testid={`icon-${key}`} {...props} />;
    } else {
      mocked[key] = val;
    }
  }
  return mocked;
});

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  trackEstimateStep: vi.fn(),
  trackLead: vi.fn(),
}));

/* ------------------------------------------------------------------ */
/*  Home page components (mock to isolate page-level rendering)       */
/* ------------------------------------------------------------------ */

const stubComponent = (name: string) => {
  const Stub = () => <div data-testid={`mock-${name}`} />;
  Stub.displayName = `Stub(${name})`;
  return Stub;
};

vi.mock('@/components/home/Hero', () => ({ default: stubComponent('Hero') }));
vi.mock('@/components/home/TrustBar', () => ({ default: stubComponent('TrustBar') }));
vi.mock('@/components/home/FeaturedServices', () => ({ default: stubComponent('FeaturedServices') }));
vi.mock('@/components/home/PrecisionProcess', () => ({ default: stubComponent('PrecisionProcess') }));
vi.mock('@/components/home/ProjectSpotlight', () => ({ default: stubComponent('ProjectSpotlight') }));
vi.mock('@/components/home/BeforeAfter', () => ({ default: stubComponent('BeforeAfter') }));
vi.mock('@/components/home/FeaturedGuides', () => ({ default: stubComponent('FeaturedGuides') }));
vi.mock('@/components/home/Testimonials', () => ({ default: stubComponent('Testimonials') }));
vi.mock('@/components/home/ServiceAreaMap', () => ({ default: stubComponent('ServiceAreaMap') }));
vi.mock('@/components/home/AssurancesBand', () => ({ default: stubComponent('AssurancesBand') }));
vi.mock('@/components/home/HomeEstimate', () => ({ default: stubComponent('HomeEstimate') }));
vi.mock('@/components/home/HomeFAQ', () => ({ default: stubComponent('HomeFAQ') }));
vi.mock('@/components/home/CTASection', () => ({ default: stubComponent('CTASection') }));

vi.mock('@/components/shared/Container', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/components/shared/SectionHeader', () => ({
  default: ({ title }: { title: string }) => <h2>{title}</h2>,
}));

vi.mock('@/components/shared/MultiStepEstimateForm', () => ({
  default: () => <div data-testid="mock-estimate-form" />,
}));

vi.mock('@/components/shared/GalleryGrid', () => ({
  default: () => <div data-testid="mock-gallery-grid" />,
}));

vi.mock('@/components/services/ServicePageTemplate', () => ({
  default: ({ data }: { data: { title: string } }) => <div data-testid="service-page">{data.title}</div>,
}));

vi.mock('@/components/services/CityPageTemplate', () => ({
  default: () => <div data-testid="mock-city-page" />,
}));

vi.mock('@/components/blog/GuideTemplate', () => ({
  default: () => <div data-testid="mock-guide-template" />,
}));

// Records every JSON-LD node a page emits (rendered as nothing), so the
// breadcrumb table below can inspect them.
const jsonLd = vi.hoisted(() => ({ schemas: [] as Record<string, unknown>[] }));
vi.mock('@/components/seo/JsonLd', () => ({
  default: ({ schema }: { schema: Record<string, unknown> }) => {
    jsonLd.schemas.push(schema);
    return null;
  },
}));

vi.mock('@/components/seo/FAQSchema', () => ({
  default: () => null,
}));

vi.mock('@/components/seo/ServiceSchema', () => ({
  default: () => null,
}));

vi.mock('@/components/seo/ArticleSchema', () => ({
  default: () => null,
}));

vi.mock('@/components/faq/FaqAccordion', () => ({
  default: () => <div data-testid="mock-faq-accordion" />,
}));

vi.mock('@/components/shared/InlineCTA', () => ({
  default: () => <div data-testid="mock-inline-cta" />,
}));

vi.mock('@/components/shared/StatCallout', () => ({
  default: () => <div data-testid="mock-stat-callout" />,
}));

vi.mock('@/components/shared/PullQuote', () => ({
  default: () => <div data-testid="mock-pull-quote" />,
}));

vi.mock('@/components/shared/GuideCard', () => ({
  default: () => <div data-testid="mock-guide-card" />,
}));

/* ------------------------------------------------------------------ */
/*  Static page smoke tests                                           */
/* ------------------------------------------------------------------ */

describe('static page smoke tests', () => {
  it('Home page renders', async () => {
    const { default: Home } = await import('@/app/page');
    expect(() => render(<Home />)).not.toThrow();
  });

  it('About page renders', async () => {
    const { default: AboutPage } = await import('@/app/about/page');
    expect(() => render(<AboutPage />)).not.toThrow();
  });

  it('Contact page renders', async () => {
    const { default: ContactPage } = await import('@/app/contact/page');
    expect(() => render(<ContactPage />)).not.toThrow();
  });

  it('Estimate hub page renders', async () => {
    const { default: EstimateHubPage } = await import('@/app/estimate/page');
    expect(() => render(<EstimateHubPage />)).not.toThrow();
  });

  it('Gallery page renders', async () => {
    const { default: GalleryPage } = await import('@/app/gallery/page');
    expect(() => render(<GalleryPage />)).not.toThrow();
  });

  it('Reviews page renders', async () => {
    const { default: ReviewsPage } = await import('@/app/reviews/page');
    const el = ReviewsPage();
    expect(() => render(el)).not.toThrow();
  });

  it('Reviews page renders filtered by service', async () => {
    const { default: ReviewsFilteredPage } = await import('@/app/reviews/filtered/page');
    const el = await ReviewsFilteredPage({ searchParams: Promise.resolve({ service: 'roofing' }) });
    expect(() => render(el)).not.toThrow();
  });

  it('Services page renders', async () => {
    const { default: ServicesPage } = await import('@/app/services/page');
    expect(() => render(<ServicesPage />)).not.toThrow();
  });

  it('Service Areas page renders', async () => {
    const { default: ServiceAreasPage } = await import('@/app/service-areas/page');
    expect(() => render(<ServiceAreasPage />)).not.toThrow();
  });

  it('FAQ page renders', async () => {
    const { default: FAQPage } = await import('@/app/faq/page');
    expect(() => render(<FAQPage />)).not.toThrow();
  });

  it('Privacy page renders the text message section', async () => {
    const { default: PrivacyPage } = await import('@/app/privacy/page');
    render(<PrivacyPage />);
    expect(screen.getByRole('heading', { name: 'Text messages (SMS)' })).toBeInTheDocument();
    expect(
      screen.getByText(
        /We do not sell or share your SMS opt-in data or personal information with third parties for marketing purposes\. No mobile information will be shared with third parties or affiliates for marketing or promotional purposes\. Text messaging originator opt-in data and consent will not be shared with any third parties\./,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Reply STOP to opt out/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Reply HELP for help/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/phone, email, or text/i)).not.toBeInTheDocument();
    expect(
      screen.getByText(
        /One more thing: is it okay if Real Elite Contracting sends you text messages at this number about your project, including estimate scheduling and updates\? Message frequency varies\. Message and data rates may apply\. Reply STOP to opt out or HELP for help\. Consent is not a condition of purchase\. Our SMS Terms are at realelitecontracting\.com\/sms-terms and our Privacy Policy is at realelitecontracting\.com\/privacy\. Do you agree to receive these text messages\? Please say yes or no\./,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/optional checkbox starts unchecked/i)).toBeInTheDocument();
    expect(screen.getByText('Effective September 30, 2026.')).toBeInTheDocument();
  });

  it('Text messaging terms page renders', async () => {
    const { default: SmsTermsPage } = await import('@/app/sms-terms/page');
    render(<SmsTermsPage />);
    expect(screen.getByRole('heading', { name: 'Terms & Conditions' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'SMS Terms' })).toBeInTheDocument();
    expect(screen.getByText('Real Elite Contracting customer updates')).toBeInTheDocument();
    expect(
      screen.getByText(
        'One more thing: is it okay if Real Elite Contracting sends you text messages at this number about your project, including estimate scheduling and updates? Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is not a condition of purchase. Our SMS Terms are at realelitecontracting.com/sms-terms and our Privacy Policy is at realelitecontracting.com/privacy. Do you agree to receive these text messages? Please say yes or no.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/step 3 of the/i)).toBeInTheDocument();
    expect(
      screen.getByText(/texting our business number with a question does not enroll anyone in recurring texts/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What happens after you opt in' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'Real Elite Contracting: You are subscribed to texts about your project, including estimate scheduling and updates. You can text photos of your project to this number. Msg frequency varies. Msg & data rates may apply. Reply HELP for help or STOP to opt out.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Carriers are not liable for any delayed or undelivered messages.'),
    ).toBeInTheDocument();
    const stop = screen.getByText('Reply STOP to opt out.');
    const help = screen.getByText('Reply HELP for help.');
    expect(stop).toHaveStyle({ fontWeight: '700' });
    expect(help).toHaveStyle({ fontWeight: '700' });
    expect(stop.tagName).toBe('STRONG');
    expect(help.tagName).toBe('STRONG');
    expect(
      screen.getByText(
        'Yes, Real Elite Contracting may text me at the number above about my project, including estimate scheduling and updates. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of purchase. See our SMS Terms and Privacy Policy.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'estimate form' })).toHaveAttribute('href', '/estimate');
    expect(screen.getByRole('img', { name: /checkbox unchecked/i })).toHaveAttribute(
      'src',
      '/images/sms-optin-form.png',
    );
    expect(screen.getByRole('link', { name: /privacy policy/i })).toHaveAttribute('href', '/privacy');
  });

  it('Process page renders', async () => {
    const { default: ProcessPage } = await import('@/app/process/page');
    expect(() => render(<ProcessPage />)).not.toThrow();
  });

  it('Warranty page renders', async () => {
    const { default: WarrantyPage } = await import('@/app/warranty/page');
    expect(() => render(<WarrantyPage />)).not.toThrow();
  });

  it('Cost guide page renders', async () => {
    const { default: CostGuidePage } = await import('@/app/cost-guide/page');
    expect(() => render(<CostGuidePage />)).not.toThrow();
  });

  it('Financing page renders', async () => {
    const { default: FinancingPage } = await import('@/app/financing/page');
    expect(() => render(<FinancingPage />)).not.toThrow();
  });

  it('Veterans page renders', async () => {
    const { default: VeteransPage } = await import('@/app/veterans/page');
    expect(() => render(<VeteransPage />)).not.toThrow();
  });

  it('Storm Damage page renders', async () => {
    const { default: StormDamagePage } = await import('@/app/storm-damage/page');
    expect(() => render(<StormDamagePage />)).not.toThrow();
  });

  it('Resources hub renders', async () => {
    const { default: ResourcesPage } = await import('@/app/resources/page');
    expect(() => render(<ResourcesPage />)).not.toThrow();
  });

  it('Resources category page renders', async () => {
    const { default: CategoryPage } = await import('@/app/resources/[category]/page');
    const el = await CategoryPage({ params: Promise.resolve({ category: 'roofing' }) });
    expect(() => render(el)).not.toThrow();
  });

  it('Permit guides index renders', async () => {
    const { default: PermitGuidesPage } = await import('@/app/permit-guides/page');
    expect(() => render(<PermitGuidesPage />)).not.toThrow();
  });

  it('every county permit guide renders', async () => {
    const { default: PermitGuidePage } = await import('@/app/permit-guides/[county]/page');
    const { PERMIT_GUIDES } = await import('@/lib/permit-guides');
    for (const g of PERMIT_GUIDES) {
      const el = await PermitGuidePage({ params: Promise.resolve({ county: g.slug }) });
      const { unmount } = render(el);
      unmount();
    }
  });

  it('Instant Roof Quote page renders', async () => {
    const { default: RoofQuotePage } = await import('@/app/instant-roof-quote/page');
    expect(() => render(<RoofQuotePage />)).not.toThrow();
  });

  it('Instant Quote hub renders', async () => {
    const { default: InstantQuotePage } = await import('@/app/instant-quote/page');
    expect(() => render(<InstantQuotePage />)).not.toThrow();
  });

  it('Instant Deck Quote page renders', async () => {
    const { default: DeckQuotePage } = await import('@/app/instant-deck-quote/page');
    expect(() => render(<DeckQuotePage />)).not.toThrow();
  });

  it('Design Consultation page renders', async () => {
    const { default: DesignPage } = await import('@/app/design-consultation/page');
    expect(() => render(<DesignPage />)).not.toThrow();
  });

  it('Paving hub page renders', async () => {
    const { default: PavingPage } = await import('@/app/paving/page');
    expect(() => render(<PavingPage />)).not.toThrow();
  });
});

/* ------------------------------------------------------------------ */
/*  Service pages (all use ServicePageTemplate)                       */
/* ------------------------------------------------------------------ */

describe('service page smoke tests', () => {
  it('/services/roofing page renders', async () => {
    const { default: Page } = await import('@/app/services/roofing/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/siding page renders', async () => {
    const { default: Page } = await import('@/app/services/siding/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/decks page renders', async () => {
    const { default: Page } = await import('@/app/services/decks/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/additions page renders', async () => {
    const { default: Page } = await import('@/app/services/additions/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/remodeling page renders', async () => {
    const { default: Page } = await import('@/app/services/remodeling/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/exterior-repairs page renders', async () => {
    const { default: Page } = await import('@/app/services/exterior-repairs/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/general-repairs page renders', async () => {
    const { default: Page } = await import('@/app/services/general-repairs/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/basements page renders', async () => {
    const { default: Page } = await import('@/app/services/basements/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/bathrooms page renders', async () => {
    const { default: Page } = await import('@/app/services/bathrooms/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/kitchens page renders', async () => {
    const { default: Page } = await import('@/app/services/kitchens/page');
    expect(() => render(<Page />)).not.toThrow();
  });

  it('/services/handyman page renders', async () => {
    const { default: Page } = await import('@/app/services/handyman/page');
    expect(() => render(<Page />)).not.toThrow();
  });
});

/* ------------------------------------------------------------------ */
/*  Blog redirect                                                     */
/* ------------------------------------------------------------------ */

describe('blog index', () => {
  it('/blog redirects to /resources', async () => {
    const { redirect } = await import('next/navigation');
    const { default: BlogIndex } = await import('@/app/blog/page');
    BlogIndex();
    expect(redirect).toHaveBeenCalledWith('/resources');
  });
});

/* ------------------------------------------------------------------ */
/*  Project System                                                    */
/* ------------------------------------------------------------------ */

describe('project system smoke tests', () => {
  const SAMPLE = 'victorian-roof-replacement-martinsburg-wv';

  it('/projects index renders', async () => {
    const { default: ProjectsPage } = await import('@/app/projects/page');
    const el = ProjectsPage();
    expect(() => render(el)).not.toThrow();
  });

  it('/projects index renders filtered by service', async () => {
    const { default: ProjectsFilteredPage } = await import('@/app/projects/filtered/page');
    const el = await ProjectsFilteredPage({ searchParams: Promise.resolve({ service: 'roofing' }) });
    expect(() => render(el)).not.toThrow();
  });

  it('/projects/[slug] withholds unconfirmed sample projects', async () => {
    const { generateStaticParams } = await import('@/app/projects/[slug]/page');
    const params = generateStaticParams();
    expect(params.some((p) => p.slug === SAMPLE)).toBe(false);
  });

  it('renders the exemplary project through ProjectPageTemplate', async () => {
    const { default: ProjectPageTemplate } = await import('@/components/projects/ProjectPageTemplate');
    // Render the retained draft as a fixture; the public route excludes it.
    const { default: project } = await import('@/lib/projects/data/victorian-roof-replacement-martinsburg-wv');
    expect(() => render(<ProjectPageTemplate project={project!} />)).not.toThrow();
  });
});

/* ------------------------------------------------------------------ */
/*  Breadcrumbs on top-level static pages                             */
/* ------------------------------------------------------------------ */

describe('top-level static pages emit one Home → page BreadcrumbList', () => {
  type PageModule = {
    default: () => React.ReactElement;
    metadata?: Metadata;
  };
  const PAGES: Array<[string, () => Promise<PageModule>]> = [
    ['/about', () => import('@/app/about/page')],
    ['/contact', () => import('@/app/contact/page')],
    ['/faq', () => import('@/app/faq/page')],
    ['/reviews', () => import('@/app/reviews/page')],
    ['/projects', () => import('@/app/projects/page')],
    ['/gallery', () => import('@/app/gallery/page')],
    ['/services', () => import('@/app/services/page')],
    ['/service-areas', () => import('@/app/service-areas/page')],
    ['/resources', () => import('@/app/resources/page')],
    ['/estimate', () => import('@/app/estimate/page')],
    ['/design-consultation', () => import('@/app/design-consultation/page')],
    ['/financing', () => import('@/app/financing/page')],
    ['/veterans', () => import('@/app/veterans/page')],
    ['/storm-damage', () => import('@/app/storm-damage/page')],
  ];

  it.each(PAGES)('%s', async (path, load) => {
    const mod = await load();
    const Page = mod.default;
    jsonLd.schemas.length = 0;
    render(<Page />);

    const crumbs = jsonLd.schemas.filter((s) => s['@type'] === 'BreadcrumbList');
    expect(crumbs).toHaveLength(1);
    const items = crumbs[0].itemListElement as Array<{ name: string; item: string; position: number }>;
    expect(items[0]).toMatchObject({ name: 'Home', position: 1 });
    const last = items[items.length - 1];
    expect(last.item).toBe(mod.metadata?.alternates?.canonical);
    expect(last.item).toBe(`https://www.realelitecontracting.com${path}`);
    expect(last.name).toBeTruthy();
    // Review-schema gates are untouched: no rating or review nodes here.
    for (const schema of jsonLd.schemas) {
      expect(JSON.stringify(schema)).not.toMatch(/"AggregateRating"|"@type":"Review"/);
    }
  });
});
