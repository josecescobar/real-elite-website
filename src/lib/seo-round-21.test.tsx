import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: React.ReactNode; [k: string]: unknown }) => (
    <a {...props}>{children}</a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: { src: string; alt: string; [k: string]: unknown }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} {...props} />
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

const { stub } = vi.hoisted(() => {
  const stub = (name: string) => {
    const Stub = () => <div data-testid={`mock-${name}`} />;
    Stub.displayName = `Stub(${name})`;
    return Stub;
  };
  return { stub };
});

vi.mock('@/components/home/PrecisionProcess', () => ({ default: stub('PrecisionProcess') }));
vi.mock('@/components/home/AssurancesBand', () => ({ default: stub('AssurancesBand') }));
vi.mock('@/components/services/StickyEstimateRail', () => ({ default: stub('StickyEstimateRail') }));
vi.mock('@/components/services/LuxuryConsultationRail', () => ({
  default: stub('LuxuryConsultationRail'),
}));
vi.mock('@/components/services/InvestmentRanges', () => ({ default: stub('InvestmentRanges') }));
vi.mock('@/components/services/RelatedGuides', () => ({ default: stub('RelatedGuides') }));
vi.mock('@/components/blog/RelatedGuides', () => ({ default: stub('RelatedGuides') }));
vi.mock('@/components/projects/RelatedProjectsRail', () => ({
  default: stub('RelatedProjectsRail'),
}));
vi.mock('@/components/reviews/ReviewsSection', () => ({ default: stub('ReviewsSection') }));
vi.mock('@/components/services/OutdoorLivingInspiration', () => ({
  default: stub('OutdoorLivingInspiration'),
}));


import fs from 'node:fs';
import ComboPage from '@/app/services/[service]/[city]/page';
import TownPage, { generateMetadata as townMetadata } from '@/app/service-areas/[slug]/[service]/page';
import PermitPage, { generateMetadata as permitMetadata } from '@/app/permit-guides/[county]/page';
import { generateMetadata as comboMetadata } from '@/app/services/[service]/[city]/page';
import CityPageTemplate from '@/components/services/CityPageTemplate';
import { ALL_SERVICE_AREAS, CITY_DATA, areaAncestors } from '@/lib/constants';
import { CONTENT, splitComboKey } from '@/lib/service-city-content';
import { getPermitGuide } from '@/lib/permit-guides';
import { getTownServicePage, contractorPath } from '@/lib/town-service-pages';

function expectLink(container: HTMLElement, href: string) {
  const link = container.querySelector(`a[href="${href}"]`);
  expect(link, href).toBeTruthy();
  expect(link?.textContent?.trim(), href).toBeTruthy();
  expect(link?.closest('details'), href).toBeNull();
}

const permits = [
  'howard-county-md', 'frederick-county-va', 'frederick-county-md',
  'montgomery-county-md', 'loudoun-county-va', 'carroll-county-md',
];

describe('SEO round 21 striking-distance pages', () => {
  it('renders every published NoVA basement page in the regional directory, without retired or unpublished links', async () => {
    const result = render(await ComboPage({ params: Promise.resolve({ service: 'basements', city: 'northern-virginia' }) }));
    const directory = [...result.container.querySelectorAll('h2')].find((h) => h.textContent === 'Northern Virginia basement finishing by location')?.parentElement;
    expect(directory).toBeTruthy();
    const expected = Object.keys(CONTENT).flatMap((key) => {
      const { service, city } = splitComboKey(key);
      const area = ALL_SERVICE_AREAS.find((row) => row.slug === city);
      if (service !== 'basements' || !area || city === 'northern-virginia') return [];
      return areaAncestors(area).some((ancestor) => ancestor.slug === 'northern-virginia')
        ? [`/services/basements/${city}`] : [];
    });
    expect(expected.length).toBeGreaterThan(20);
    expect([...directory!.querySelectorAll('a')].map((a) => a.getAttribute('href')).sort()).toEqual(expected.sort());
    for (const href of expected) expectLink(result.container, href);
    // Include established Virginia locations whose catalog rows have no region parent.
    for (const key of Object.keys(CONTENT)) {
      const { service, city } = splitComboKey(key);
      const area = ALL_SERVICE_AREAS.find((row) => row.slug === city);
      if (service === 'basements' && area?.state === 'VA' && city !== 'northern-virginia') {
        expectLink(result.container, `/services/basements/${city}`);
      }
    }
  });

  it('links Fairfax basement service from the permit guide, county page, and regional area page', async () => {
    const href = '/services/basements/fairfax-va';
    const guide = render(await PermitPage({ params: Promise.resolve({ county: 'fairfax-county-va' }) }));
    expectLink(guide.container, href);
    expect(guide.container.querySelector(`a[href="${href}"]`)?.textContent).toMatch(/City of Fairfax/);
    guide.unmount();
    for (const slug of ['fairfax-county-va', 'northern-virginia']) {
      const area = ALL_SERVICE_AREAS.find((row) => row.slug === slug)!;
      const result = render(<CityPageTemplate city={area} data={CITY_DATA[slug]} />);
      expectLink(result.container, href);
      result.unmount();
    }
  });

  it('keeps Ashburn kitchen intents distinct, cross-links both pages, and gives the guide its own canonical', async () => {
    const servicePath = '/services/kitchens/ashburn-va';
    const planningPath = '/service-areas/ashburn-va/kitchens';
    const params = Promise.resolve({ slug: 'ashburn-va', service: 'kitchens' });
    const serviceParams = Promise.resolve({ city: 'ashburn-va', service: 'kitchens' });
    const planningMeta = await townMetadata({ params });
    const serviceMeta = await comboMetadata({ params: serviceParams });
    expect(planningMeta.alternates?.canonical).toBe(`https://www.realelitecontracting.com${planningPath}`);
    expect(planningMeta.title).not.toEqual(serviceMeta.title);
    expect(planningMeta.description).not.toEqual(serviceMeta.description);
    expect(contractorPath(getTownServicePage('ashburn-va', 'kitchens')!)).toBe(servicePath);
    const planning = render(await TownPage({ params }));
    const planningH1 = planning.container.querySelector('h1')?.textContent;
    expect(planningH1).toMatch(/Planning/);
    expectLink(planning.container, servicePath);
    expect(planning.container.textContent).not.toContain(CONTENT['kitchens-ashburn-va']!.paragraphs[0]);
    planning.unmount();
    const service = render(await ComboPage({ params: serviceParams }));
    expect(service.container.querySelector('h1')?.textContent).not.toBe(planningH1);
    expectLink(service.container, planningPath);
    service.unmount();
    const area = ALL_SERVICE_AREAS.find((row) => row.slug === 'ashburn-va')!;
    const town = render(<CityPageTemplate city={area} data={CITY_DATA['ashburn-va']} />);
    expectLink(town.container, servicePath);
  });

  it('connects the Ashburn basement service to cost research and the blog back with an exact-match anchor', async () => {
    const result = render(await ComboPage({ params: Promise.resolve({ service: 'basements', city: 'ashburn-va' }) }));
    expectLink(result.container, '/blog/basement-remodeling-cost-ashburn-leesburg-2026');
    const blog = fs.readFileSync('content/blog/basement-remodeling-cost-ashburn-leesburg-2026.md', 'utf8');
    expect(blog).toContain('[basement remodeling Ashburn VA](/services/basements/ashburn-va)');
  });

  it('emits unique, complete permit descriptions at or below 155 characters', async () => {
    const descriptions: string[] = [];
    for (const county of permits) {
      const meta = await permitMetadata({ params: Promise.resolve({ county }) });
      const description = String(meta.description);
      expect(description.length).toBeLessThanOrEqual(155);
      expect(description).toMatch(/\.$/);
      expect(description).toBe(getPermitGuide(county)!.description);
      descriptions.push(description);
    }
    expect(new Set(descriptions).size).toBe(permits.length);
  });

  it.each([
    ['decks', 'ellicott-city-md', '/permit-guides/howard-county-md'],
    ['basements', 'columbia-md', '/permit-guides/howard-county-md'],
    ['outdoor-living', 'olney-md', '/permit-guides/montgomery-county-md'],
    ['basements', 'frederick-md', '/permit-guides/frederick-county-md'],
  ])('renders local FAQ and contextual links on %s/%s', async (service, city, href) => {
    const result = render(await ComboPage({ params: Promise.resolve({ service, city }) }));
    expectLink(result.container, href);
    const entry = CONTENT[`${service}-${city}` as keyof typeof CONTENT]!;
    expect(result.container.textContent).toContain(entry.faqs![0].answer);
  });

  it('keeps the newly authored sections and planning paragraphs unique across service pages and blogs', () => {
    const sectionIds = new Set([
      'local-basement-pages', 'permit-jurisdictions', 'additional-virginia-basements',
      'jurisdiction', 'ashburn-kitchen-planning', 'ashburn-cost',
      'frederick-permit-planning', 'columbia-room-plan', 'ellicott-deck-scope',
    ]);
    const sentences = (text: string) => text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length >= 40);
    const authored = Object.entries(CONTENT).flatMap(([key, entry]) =>
      (entry?.sections ?? []).filter((section) => sectionIds.has(section.id))
        .flatMap((section) => section.paragraphs.flatMap((p) => sentences(p).map((sentence) => ({ key, sentence }))))
    );
    const planning = getTownServicePage('ashburn-va', 'kitchens')!;
    authored.push(...planning.planningParagraphs!.flatMap((p) => sentences(p).map((sentence) => ({ key: 'ashburn-kitchen-planning-page', sentence }))));
    const blogs = fs.readdirSync('content/blog').filter((name) => name.endsWith('.md'))
      .map((name) => fs.readFileSync(`content/blog/${name}`, 'utf8'));
    for (const { key, sentence } of authored) {
      expect(authored.filter((row) => row.sentence === sentence), sentence).toHaveLength(1);
      for (const [otherKey, entry] of Object.entries(CONTENT)) {
        if (otherKey !== key) expect(JSON.stringify(entry), `${key} duplicates ${otherKey}`).not.toContain(sentence);
      }
      for (const blog of blogs) expect(blog, sentence).not.toContain(sentence);
    }
  });

  it('renders the Sterling basement FAQ and regional service link', () => {
    const area = ALL_SERVICE_AREAS.find((row) => row.slug === 'sterling-va')!;
    const result = render(<CityPageTemplate city={area} data={CITY_DATA['sterling-va']} />);
    expectLink(result.container, '/services/basements/northern-virginia');
    expect(result.container.textContent).toContain(CITY_DATA['sterling-va'].faqs![0].answer);
    expect(result.container.querySelector('h1')?.textContent).toBe('Basement Remodeling in Sterling, VA');
  });
});
